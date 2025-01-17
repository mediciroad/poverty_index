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
  'Field Bachelor\'s'
];

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    )

    const { selectedColumns = [], selections = [] } = await req.json() as RequestBody

    // Validate selected columns
    const validSelectedColumns = selectedColumns.filter(col => VALID_COLUMNS.includes(col));

    if (validSelectedColumns.length === 0) {
      throw new Error('No valid columns selected');
    }

    console.log('Querying with columns:', validSelectedColumns);

    // Fetch demographic data including geometry
    const { data: censusData, error: censusError } = await supabaseClient
      .from('demographic_data')
      .select(`
        GEOID,
        geometry,
        ${validSelectedColumns.join(',')}
      `)

    if (censusError) {
      console.error('Database error:', censusError);
      throw censusError;
    }

    // Transform into GeoJSON format
    const geojsonData = {
      type: 'FeatureCollection',
      features: censusData.map(tract => ({
        type: 'Feature',
        geometry: tract.geometry,
        properties: {
          tract_id: tract.GEOID,
          ...validSelectedColumns.reduce((acc, column) => ({
            ...acc,
            [column]: parseFloat(tract[column]) || 0
          }), {}),
          // Calculate sum for choropleth intensity
          sum: validSelectedColumns.reduce((sum, column) => sum + (parseFloat(tract[column]) || 0), 0),
          // Create hover string with all indicator values
          hover_string: validSelectedColumns
            .map(col => `${col}: ${tract[col] || 'N/A'}`)
            .join('\n')
        }
      }))
    }

    // Calculate statistics for color scaling
    const sums = geojsonData.features.map(f => f.properties.sum)
    const maxValue = Math.max(...sums)
    const minValue = Math.min(...sums)

    return new Response(
      JSON.stringify({
        data: geojsonData,
        statistics: {
          min: minValue,
          max: maxValue
        }
      }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    )
  } catch (error) {
    console.error('Error:', error)
    return new Response(
      JSON.stringify({ 
        error: error.message,
        details: error
      }), 
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
        status: 400,
      }
    )
  }
})