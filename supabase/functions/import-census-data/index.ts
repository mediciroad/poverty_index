import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'
import { parse } from 'https://deno.land/std@0.181.0/encoding/csv.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const formData = await req.formData()
    const file = formData.get('file')

    if (!file || !(file instanceof File)) {
      console.error('No valid file found in request')
      return new Response(
        JSON.stringify({ 
          error: 'No file uploaded',
          details: 'The request must include a valid CSV file'
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    console.log('Processing file:', file.name, 'Size:', file.size, 'Type:', file.type)

    // Read and parse the CSV file
    const csvText = await file.text()
    console.log('CSV content preview:', csvText.substring(0, 500)) // Log first 500 chars for debugging
    
    if (!csvText.trim()) {
      console.error('CSV file is empty')
      return new Response(
        JSON.stringify({ 
          error: 'CSV file is empty',
          details: 'The uploaded file contains no data'
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    // Parse CSV with flexible options
    let rows;
    try {
      rows = parse(csvText, {
        skipFirstRow: true,
        separator: ",",
      })
      console.log('Successfully parsed CSV. Row count:', rows.length)
      console.log('Column count:', rows[0]?.length)
      console.log('First row:', JSON.stringify(rows[0]))
    } catch (parseError) {
      console.error('Failed to parse CSV:', parseError)
      return new Response(
        JSON.stringify({ 
          error: 'Invalid CSV format',
          details: parseError.message
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    if (!Array.isArray(rows) || rows.length === 0) {
      console.error('No data rows found in CSV')
      return new Response(
        JSON.stringify({ 
          error: 'CSV file contains no data rows',
          details: 'The file appears to be empty or contains only headers'
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    // Process and validate the data
    const processedData = rows
      .map((row: any, index: number) => {
        if (!Array.isArray(row)) {
          console.log(`Row ${index} is not an array:`, row)
          return null
        }

        // Skip rows with null, undefined, or empty tract_id
        if (!row[1] || row[1].trim() === '') {
          console.log(`Row ${index + 1}: Missing tract_id`)
          return null
        }

        const processedRow = {
          tract_id: row[1].trim(),
          state: row[0] || null,
          county: row[2] || null,
          dc_hpn_name: row[3] || null,
          code: row[4] || null,
          hpn_label: row[5] || null,
          gis_id: row[6] || null,
          global_id: row[7] || null,
          total_population: parseInt(row[8]) || null,
          below_poverty_level: parseInt(row[9]) || null,
          at_or_above_poverty_level: parseInt(row[10]) || null,
          total_population_one_race: parseInt(row[11]) || null,
          white_alone: parseInt(row[12]) || null,
          black_or_african_american_alone: parseInt(row[13]) || null,
          american_indian_alaska_native_alone: parseInt(row[14]) || null,
          asian_alone: parseInt(row[15]) || null,
          native_hawaiian_pacific_islander_alone: parseInt(row[16]) || null,
          some_other_race_alone: parseInt(row[17]) || null,
          two_or_more_races: parseInt(row[18]) || null,
          household_relationship: parseFloat(row[20]) || null,
          family_type_children: parseFloat(row[21]) || null,
          educational_attainment: parseFloat(row[22]) || null,
          poverty_by_family_type: parseFloat(row[24]) || null,
          disability_sex_age: parseFloat(row[25]) || null,
          household_income: parseFloat(row[26]) || null,
          food_stamps: parseFloat(row[27]) || null,
          food_stamps_snap: parseFloat(row[28]) || null,
          employment_16_plus: parseFloat(row[29]) || null,
          occupants_per_room: parseFloat(row[30]) || null,
          rooms_in_units: parseFloat(row[31]) || null,
          housing_cost_percentage: parseFloat(row[32]) || null,
          health_insurance: parseFloat(row[33]) || null,
          internet_subscriptions: parseFloat(row[34]) || null,
          field_bachelors: parseFloat(row[35]) || null
        }

        // Log detailed information for the first few rows
        if (index < 3) {
          console.log(`Row ${index + 1} data:`, JSON.stringify(processedRow))
        }

        // Validate that at least one field besides tract_id has a value
        const hasData = Object.entries(processedRow)
          .some(([key, value]) => key !== 'tract_id' && value !== null)

        if (!hasData) {
          console.log(`Row ${index + 1}: No valid data besides tract_id`)
          return null
        }

        return processedRow
      })
      .filter((row): row is NonNullable<typeof row> => row !== null)

    console.log('Valid processed rows:', processedData.length)

    if (processedData.length === 0) {
      return new Response(
        JSON.stringify({ 
          error: 'No valid rows found in CSV',
          details: 'All rows were either empty, missing tract_id, or contained no valid data. Please ensure your CSV has the correct column structure: state, tract_id, county, etc.'
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    // Insert the data in batches
    const batchSize = 100
    let insertedCount = 0
    let errors = []
    
    for (let i = 0; i < processedData.length; i += batchSize) {
      const batch = processedData.slice(i, i + batchSize)
      console.log(`Processing batch ${i/batchSize + 1} of ${Math.ceil(processedData.length/batchSize)}`)
      
      const { error } = await supabase
        .from('census_tracts')
        .upsert(batch, { 
          onConflict: 'tract_id',
          ignoreDuplicates: false
        })

      if (error) {
        console.error(`Error inserting batch ${i/batchSize + 1}:`, error)
        errors.push(`Batch ${i/batchSize + 1}: ${error.message}`)
      } else {
        insertedCount += batch.length
        console.log(`Successfully inserted batch ${i/batchSize + 1}`)
      }
    }

    if (errors.length > 0) {
      return new Response(
        JSON.stringify({ 
          error: 'Some batches failed to import',
          details: errors,
          rowsProcessed: insertedCount,
          totalRows: rows.length,
          validRows: processedData.length,
          skippedRows: rows.length - processedData.length
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    return new Response(
      JSON.stringify({ 
        message: 'Data imported successfully', 
        rowsProcessed: insertedCount,
        totalRows: rows.length,
        validRows: processedData.length,
        skippedRows: rows.length - processedData.length
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    )

  } catch (error) {
    console.error('Unexpected error:', error)
    return new Response(
      JSON.stringify({ 
        error: 'An unexpected error occurred', 
        details: error.message,
        stack: error.stack
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    )
  }
})