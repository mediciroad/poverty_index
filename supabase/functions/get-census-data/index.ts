import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

interface RequestBody {
  selectedColumns: string[];
  selections?: string[];
}

// List of valid columns from the census_tracts table
const VALID_COLUMNS = [
  'poverty_rate',
  'median_income',
  'population',
  'total_population',
  'below_poverty_level',
  'at_or_above_poverty_level',
  'total_population_one_race',
  'white_alone',
  'black_or_african_american_alone',
  'american_indian_alaska_native_alone',
  'asian_alone',
  'native_hawaiian_pacific_islander_alone',
  'some_other_race_alone',
  'two_or_more_races',
  'household_relationship',
  'family_type_children',
  'educational_attainment',
  'poverty_by_family_type',
  'disability_sex_age',
  'household_income',
  'food_stamps',
  'food_stamps_snap',
  'employment_16_plus',
  'occupants_per_room',
  'rooms_in_units',
  'housing_cost_percentage',
  'health_insurance',
  'internet_subscriptions',
  'field_bachelors'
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

    // Fetch census tract data including geometry and selected indicators
    const { data: censusData, error: censusError } = await supabaseClient
      .from('census_tracts')
      .select(`
        tract_id,
        geom,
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
        geometry: tract.geom,
        properties: {
          tract_id: tract.tract_id,
          ...validSelectedColumns.reduce((acc, column) => ({
            ...acc,
            [column]: tract[column]
          }), {}),
          // Calculate sum for choropleth intensity
          sum: validSelectedColumns.reduce((sum, column) => sum + (parseFloat(tract[column]) || 0), 0),
          // Create hover string with all indicator values
          hover_string: validSelectedColumns
            .map(col => `${col.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}: ${tract[col] || 'N/A'}`)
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