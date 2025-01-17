import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

interface RequestBody {
  selectedColumns: string[];
  selections?: string[];
}

Deno.serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    )

    // Get request body
    const { selectedColumns, selections = [] } = await req.json() as RequestBody

    // Fetch census tract data from the database
    const { data: censusData, error: censusError } = await supabaseClient
      .from('census_tracts')
      .select('*')

    if (censusError) throw censusError

    // Process the data similar to the Flask implementation
    const processedData = censusData.map(tract => {
      // Calculate sum of selected indicators
      const sum = selectedColumns.reduce((acc, col) => acc + (tract[col] || 0), 0)
      
      return {
        GEOID: tract.tract_id,
        sum,
        ...tract,
        hover_string: selectedColumns.filter(col => tract[col] === 1).join(', ')
      }
    })

    // Calculate statistics
    const maxValue = Math.max(...processedData.map(d => d.sum))
    const meanValue = processedData.reduce((acc, d) => acc + d.sum, 0) / processedData.length

    // If there are selections, filter the data
    const highlightedData = selections.length > 0
      ? processedData.filter(d => selections.includes(d.GEOID))
      : []

    return new Response(
      JSON.stringify({
        data: processedData,
        highlights: highlightedData,
        statistics: {
          max: maxValue,
          mean: meanValue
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