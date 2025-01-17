import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

interface RequestBody {
  selectedColumns: string[];
  selections?: string[];
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    )

    const { selectedColumns, selections = [] } = await req.json() as RequestBody

    // Fetch census tract data including geometry and selected indicators
    const { data: censusData, error: censusError } = await supabaseClient
      .from('census_tracts')
      .select(`
        tract_id,
        geom,
        ${selectedColumns.join(',')}
      `)

    if (censusError) throw censusError

    // Transform into GeoJSON format
    const geojsonData = {
      type: 'FeatureCollection',
      features: censusData.map(tract => ({
        type: 'Feature',
        geometry: tract.geom,
        properties: {
          tract_id: tract.tract_id,
          ...selectedColumns.reduce((acc, column) => ({
            ...acc,
            [column]: tract[column]
          }), {}),
          // Calculate sum for choropleth intensity
          sum: selectedColumns.reduce((sum, column) => sum + (parseFloat(tract[column]) || 0), 0),
          // Create hover string with all indicator values
          hover_string: selectedColumns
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
    return new Response(JSON.stringify({ error: error.message }), {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json',
      },
      status: 400,
    })
  }
})