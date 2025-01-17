import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

interface RequestBody {
  selectedColumns: string[];
  selections?: string[];
}

// List of valid columns from the demographic_data table
const VALID_COLUMNS = [
  'Total population',
  'Below poverty level',
  'At or above poverty level',
  'Total Population (One Race)',
  'White Alone',
  'Black or African American Alone',
  'American Indian and Alaska Native Alone',
  'Asian Alone',
  'Native Hawaiian and Other Pacific Islander Alone',
  'Some Other Race Alone',
  'Two or More Races',
  'Household Relationship',
  'Family Type Children',
  'Educational Attainment',
  'Poverty Status',
  'Poverty by Family Type',
  'Disability Sex Age',
  'Household Income',
  'Food Stamps',
  'Food Stamps SNAP',
  'Employment 16+',
  'Occupants Per Room',
  'Rooms in Units',
  'Housing Cost %',
  'Health Insurance',
  'Internet Subscriptions',
  'Field Bachelor\'s',
  'DC_HPN_NAME'  // Add this
];

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    )

    // Parse request body and validate
    const requestData = await req.json() as RequestBody;
    console.log('Received request with data:', requestData);

    if (!requestData || !Array.isArray(requestData.selectedColumns)) {
      console.error('Invalid request format:', requestData);
      throw new Error('Invalid request format: selectedColumns must be an array');
    }

    const validSelectedColumns = requestData.selectedColumns.filter(col => VALID_COLUMNS.includes(col));
    console.log('Valid selected columns:', validSelectedColumns);

    if (validSelectedColumns.length === 0) {
      console.log('No valid columns selected');
      return new Response(
        JSON.stringify({
          data: {
            type: 'FeatureCollection',
            features: []
          }
        }),
        {
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
          status: 200
        }
      );
    }

    // Fetch demographic data including geometry
    const { data: censusData, error: censusError } = await supabaseClient
      .from('demographic_data')
      .select(`
        GEOID,
        geometry,
        ${validSelectedColumns.map(col => `"${col}"`).join(',')}
      `);

    if (censusError) {
      console.error('Database error:', censusError);
      throw censusError;
    }

    if (!censusData || !Array.isArray(censusData)) {
      console.error('Invalid census data format:', censusData);
      throw new Error('Invalid census data format');
    }

    console.log('Number of records fetched:', censusData.length);
    console.log('Sample raw census data:', censusData[0]);

    // Transform into GeoJSON format
    const geojsonData = {
      type: 'FeatureCollection',
      features: censusData.map(tract => {
        // Parse geometry from the jsonb column
        let geometry = tract.geometry;
        if (!geometry) {
          console.warn('Missing geometry for tract:', tract.GEOID);
          // Provide an empty polygon as fallback
          geometry = {
            type: 'Polygon',
            coordinates: [[]]
          };
        }

        // Convert string values to numbers and handle null, undefined, NaN or invalid numeric values
        const numericProperties = validSelectedColumns.reduce((acc, col) => {
          // Special handling for DC_HPN_NAME since it's not numeric
          if (col === 'DC_HPN_NAME') {
            return {
              ...acc,
              [col]: tract[col] || null
            };
          }
          
          const value = tract[col];
          const numValue = value === null || value === undefined || isNaN(parseFloat(String(value).replace(/,/g, ''))) 
            ? 0 
            : typeof value === 'number' 
              ? value 
              : parseFloat(String(value).replace(/,/g, ''));
          return {
            ...acc,
            [col]: numValue
          };
        }, {});

        // Calculate sum for choropleth intensity, excluding null values and DC_HPN_NAME
        const sum = Object.entries(numericProperties)
          .filter(([key]) => key !== 'DC_HPN_NAME')
          .reduce((a, [_, b]) => a + b, 0);

        return {
          type: 'Feature',
          geometry,
          properties: {
            tract_id: tract.GEOID,
            ...numericProperties,
            sum,
            has_data: sum !== null,
            hover_string: validSelectedColumns
              .map(col => `${col}: ${tract[col] ?? 'No data'}`)
              .join('\n')
          }
        };
      })
    };

    console.log('Number of features generated:', geojsonData.features.length);
    console.log('Sample transformed feature:', geojsonData.features[0]);

    return new Response(
      JSON.stringify({
        data: geojsonData,
        statistics: {
          min: Math.min(...geojsonData.features.map(f => f.properties.sum).filter(val => val !== null)),
          max: Math.max(...geojsonData.features.map(f => f.properties.sum).filter(val => val !== null))
        }
      }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
        status: 200
      }
    )
  } catch (error) {
    console.error('Error in get-census-data function:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message,
        details: String(error)
      }), 
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
        status: 500,
      }
    )
  }
})
