export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      census_tracts: {
        Row: {
          american_indian_alaska_native_alone: number | null
          asian_alone: number | null
          at_or_above_poverty_level: number | null
          below_poverty_level: number | null
          black_or_african_american_alone: number | null
          code: string | null
          county: string | null
          created_at: string
          dc_hpn_name: string | null
          disability_sex_age: number | null
          educational_attainment: number | null
          employment_16_plus: number | null
          family_type_children: number | null
          field_bachelors: number | null
          food_stamps: number | null
          food_stamps_snap: number | null
          geom: Json | null
          gis_id: string | null
          global_id: string | null
          health_insurance: number | null
          household_income: number | null
          household_relationship: number | null
          housing_cost_percentage: number | null
          hpn_label: string | null
          id: number
          internet_subscriptions: number | null
          median_income: number | null
          native_hawaiian_pacific_islander_alone: number | null
          occupants_per_room: number | null
          population: number | null
          poverty_by_family_type: number | null
          poverty_rate: number | null
          rooms_in_units: number | null
          some_other_race_alone: number | null
          state: string | null
          total_population: number | null
          total_population_one_race: number | null
          tract_id: string
          two_or_more_races: number | null
          updated_at: string
          white_alone: number | null
        }
        Insert: {
          american_indian_alaska_native_alone?: number | null
          asian_alone?: number | null
          at_or_above_poverty_level?: number | null
          below_poverty_level?: number | null
          black_or_african_american_alone?: number | null
          code?: string | null
          county?: string | null
          created_at?: string
          dc_hpn_name?: string | null
          disability_sex_age?: number | null
          educational_attainment?: number | null
          employment_16_plus?: number | null
          family_type_children?: number | null
          field_bachelors?: number | null
          food_stamps?: number | null
          food_stamps_snap?: number | null
          geom?: Json | null
          gis_id?: string | null
          global_id?: string | null
          health_insurance?: number | null
          household_income?: number | null
          household_relationship?: number | null
          housing_cost_percentage?: number | null
          hpn_label?: string | null
          id?: number
          internet_subscriptions?: number | null
          median_income?: number | null
          native_hawaiian_pacific_islander_alone?: number | null
          occupants_per_room?: number | null
          population?: number | null
          poverty_by_family_type?: number | null
          poverty_rate?: number | null
          rooms_in_units?: number | null
          some_other_race_alone?: number | null
          state?: string | null
          total_population?: number | null
          total_population_one_race?: number | null
          tract_id: string
          two_or_more_races?: number | null
          updated_at?: string
          white_alone?: number | null
        }
        Update: {
          american_indian_alaska_native_alone?: number | null
          asian_alone?: number | null
          at_or_above_poverty_level?: number | null
          below_poverty_level?: number | null
          black_or_african_american_alone?: number | null
          code?: string | null
          county?: string | null
          created_at?: string
          dc_hpn_name?: string | null
          disability_sex_age?: number | null
          educational_attainment?: number | null
          employment_16_plus?: number | null
          family_type_children?: number | null
          field_bachelors?: number | null
          food_stamps?: number | null
          food_stamps_snap?: number | null
          geom?: Json | null
          gis_id?: string | null
          global_id?: string | null
          health_insurance?: number | null
          household_income?: number | null
          household_relationship?: number | null
          housing_cost_percentage?: number | null
          hpn_label?: string | null
          id?: number
          internet_subscriptions?: number | null
          median_income?: number | null
          native_hawaiian_pacific_islander_alone?: number | null
          occupants_per_room?: number | null
          population?: number | null
          poverty_by_family_type?: number | null
          poverty_rate?: number | null
          rooms_in_units?: number | null
          some_other_race_alone?: number | null
          state?: string | null
          total_population?: number | null
          total_population_one_race?: number | null
          tract_id?: string
          two_or_more_races?: number | null
          updated_at?: string
          white_alone?: number | null
        }
        Relationships: []
      }
      demographic_data: {
        Row: {
          "American Indian and Alaska Native Alone": number | null
          "Asian Alone": number | null
          "At or above poverty level": number | null
          "Below poverty level": number | null
          "Black or African American Alone": number | null
          CODE: string | null
          COUNTY: string | null
          DC_HPN_NAME: string | null
          "Disability Sex Age": number | null
          "Educational Attainment": number | null
          "Employment 16+": number | null
          "Family Type Children": number | null
          "Field Bachelor's": number | null
          "Food Stamps": number | null
          "Food Stamps SNAP": number | null
          GEOID: string | null
          geometry: Json | null
          GIS_ID: string | null
          GLOBALID: string | null
          "Health Insurance": number | null
          "Household Income": number | null
          "Household Relationship": number | null
          "Housing Cost %": number | null
          HPN_LABEL: string | null
          "Internet Subscriptions": number | null
          "Native Hawaiian and Other Pacific Islander Alone": number | null
          "Occupants Per Room": number | null
          "Poverty by Family Type": number | null
          "Poverty Status": number | null
          "Rooms in Units": number | null
          "Some Other Race Alone": number | null
          STATE: string | null
          "Total population": number | null
          "Total Population (One Race)": number | null
          "Two or More Races": number | null
          "White Alone": number | null
        }
        Insert: {
          "American Indian and Alaska Native Alone"?: number | null
          "Asian Alone"?: number | null
          "At or above poverty level"?: number | null
          "Below poverty level"?: number | null
          "Black or African American Alone"?: number | null
          CODE?: string | null
          COUNTY?: string | null
          DC_HPN_NAME?: string | null
          "Disability Sex Age"?: number | null
          "Educational Attainment"?: number | null
          "Employment 16+"?: number | null
          "Family Type Children"?: number | null
          "Field Bachelor's"?: number | null
          "Food Stamps"?: number | null
          "Food Stamps SNAP"?: number | null
          GEOID?: string | null
          geometry?: Json | null
          GIS_ID?: string | null
          GLOBALID?: string | null
          "Health Insurance"?: number | null
          "Household Income"?: number | null
          "Household Relationship"?: number | null
          "Housing Cost %"?: number | null
          HPN_LABEL?: string | null
          "Internet Subscriptions"?: number | null
          "Native Hawaiian and Other Pacific Islander Alone"?: number | null
          "Occupants Per Room"?: number | null
          "Poverty by Family Type"?: number | null
          "Poverty Status"?: number | null
          "Rooms in Units"?: number | null
          "Some Other Race Alone"?: number | null
          STATE?: string | null
          "Total population"?: number | null
          "Total Population (One Race)"?: number | null
          "Two or More Races"?: number | null
          "White Alone"?: number | null
        }
        Update: {
          "American Indian and Alaska Native Alone"?: number | null
          "Asian Alone"?: number | null
          "At or above poverty level"?: number | null
          "Below poverty level"?: number | null
          "Black or African American Alone"?: number | null
          CODE?: string | null
          COUNTY?: string | null
          DC_HPN_NAME?: string | null
          "Disability Sex Age"?: number | null
          "Educational Attainment"?: number | null
          "Employment 16+"?: number | null
          "Family Type Children"?: number | null
          "Field Bachelor's"?: number | null
          "Food Stamps"?: number | null
          "Food Stamps SNAP"?: number | null
          GEOID?: string | null
          geometry?: Json | null
          GIS_ID?: string | null
          GLOBALID?: string | null
          "Health Insurance"?: number | null
          "Household Income"?: number | null
          "Household Relationship"?: number | null
          "Housing Cost %"?: number | null
          HPN_LABEL?: string | null
          "Internet Subscriptions"?: number | null
          "Native Hawaiian and Other Pacific Islander Alone"?: number | null
          "Occupants Per Room"?: number | null
          "Poverty by Family Type"?: number | null
          "Poverty Status"?: number | null
          "Rooms in Units"?: number | null
          "Some Other Race Alone"?: number | null
          STATE?: string | null
          "Total population"?: number | null
          "Total Population (One Race)"?: number | null
          "Two or More Races"?: number | null
          "White Alone"?: number | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type PublicSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  PublicTableNameOrOptions extends
    | keyof (PublicSchema["Tables"] & PublicSchema["Views"])
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
        Database[PublicTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
      Database[PublicTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : PublicTableNameOrOptions extends keyof (PublicSchema["Tables"] &
        PublicSchema["Views"])
    ? (PublicSchema["Tables"] &
        PublicSchema["Views"])[PublicTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  PublicEnumNameOrOptions extends
    | keyof PublicSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends PublicEnumNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = PublicEnumNameOrOptions extends { schema: keyof Database }
  ? Database[PublicEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : PublicEnumNameOrOptions extends keyof PublicSchema["Enums"]
    ? PublicSchema["Enums"][PublicEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof PublicSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof PublicSchema["CompositeTypes"]
    ? PublicSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never
