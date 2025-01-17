import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { parse } from 'https://deno.land/std@0.181.0/encoding/csv.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Get the CSV file from the request
    const formData = await req.formData()
    const file = formData.get('file')

    if (!file || !(file instanceof File)) {
      throw new Error('No file uploaded')
    }

    // Read and parse the CSV file
    const csvText = await file.text()
    
    // Log the first few lines of the CSV for debugging
    console.log('First 500 characters of CSV:', csvText.substring(0, 500))

    // Parse CSV with more explicit options
    const rows = parse(csvText, {
      skipFirstRow: true,
      separator: ",",
      columns: [
        "STATE",
        "GEOID",
        "COUNTY",
        "DC_HPN_NAME",
        "CODE",
        "HPN_LABEL",
        "GIS_ID",
        "GLOBALID",
        "Total population",
        "Below poverty level",
        "At or above poverty level",
        "Total Population (One Race)",
        "White Alone",
        "Black or African American Alone",
        "American Indian and Alaska Native Alone",
        "Asian Alone",
        "Native Hawaiian and Other Pacific Islander Alone",
        "Some Other Race Alone",
        "Two or More Races",
        "geometry",
        "Household Relationship",
        "Family Type Children",
        "Educational Attainment",
        "Poverty Status",
        "Poverty by Family Type",
        "Disability Sex Age",
        "Household Income",
        "Food Stamps",
        "Food Stamps SNAP",
        "Employment 16+",
        "Occupants Per Room",
        "Rooms in Units",
        "Housing Cost %",
        "Health Insurance",
        "Internet Subscriptions",
        "Field Bachelor's"
      ]
    })

    console.log(`Processing ${rows.length} rows from CSV`)

    // Process and insert the data
    const processedData = rows.map((row: any) => ({
      tract_id: row['GEOID'],
      state: row['STATE'],
      county: row['COUNTY'],
      dc_hpn_name: row['DC_HPN_NAME'],
      code: row['CODE'],
      hpn_label: row['HPN_LABEL'],
      gis_id: row['GIS_ID'],
      global_id: row['GLOBALID'],
      total_population: parseInt(row['Total population']) || null,
      below_poverty_level: parseInt(row['Below poverty level']) || null,
      at_or_above_poverty_level: parseInt(row['At or above poverty level']) || null,
      total_population_one_race: parseInt(row['Total Population (One Race)']) || null,
      white_alone: parseInt(row['White Alone']) || null,
      black_or_african_american_alone: parseInt(row['Black or African American Alone']) || null,
      american_indian_alaska_native_alone: parseInt(row['American Indian and Alaska Native Alone']) || null,
      asian_alone: parseInt(row['Asian Alone']) || null,
      native_hawaiian_pacific_islander_alone: parseInt(row['Native Hawaiian and Other Pacific Islander Alone']) || null,
      some_other_race_alone: parseInt(row['Some Other Race Alone']) || null,
      two_or_more_races: parseInt(row['Two or More Races']) || null,
      geom: row['geometry'] ? JSON.parse(row['geometry']) : null,
      household_relationship: parseFloat(row['Household Relationship']) || null,
      family_type_children: parseFloat(row['Family Type Children']) || null,
      educational_attainment: parseFloat(row['Educational Attainment']) || null,
      poverty_by_family_type: parseFloat(row['Poverty by Family Type']) || null,
      disability_sex_age: parseFloat(row['Disability Sex Age']) || null,
      household_income: parseFloat(row['Household Income']) || null,
      food_stamps: parseFloat(row['Food Stamps']) || null,
      food_stamps_snap: parseFloat(row['Food Stamps SNAP']) || null,
      employment_16_plus: parseFloat(row['Employment 16+']) || null,
      occupants_per_room: parseFloat(row['Occupants Per Room']) || null,
      rooms_in_units: parseFloat(row['Rooms in Units']) || null,
      housing_cost_percentage: parseFloat(row['Housing Cost %']) || null,
      health_insurance: parseFloat(row['Health Insurance']) || null,
      internet_subscriptions: parseFloat(row['Internet Subscriptions']) || null,
      field_bachelors: parseFloat(row["Field Bachelor's"]) || null
    }))

    // Insert the data in batches
    const batchSize = 100
    for (let i = 0; i < processedData.length; i += batchSize) {
      const batch = processedData.slice(i, i + batchSize)
      const { error } = await supabase
        .from('census_tracts')
        .upsert(batch, { 
          onConflict: 'tract_id',
          ignoreDuplicates: false
        })

      if (error) {
        console.error(`Error inserting batch ${i/batchSize + 1}:`, error)
        throw error
      }
      console.log(`Successfully inserted batch ${i/batchSize + 1}`)
    }

    return new Response(
      JSON.stringify({ 
        message: 'Data imported successfully', 
        rowsProcessed: processedData.length 
      }),
      { 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    )

  } catch (error) {
    console.error('Error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        },
        status: 400 
      }
    )
  }
})