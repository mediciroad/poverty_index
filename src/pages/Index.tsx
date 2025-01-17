import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Map from "@/components/Map";
import CsvUploader from "@/components/CsvUploader";

const Index = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedIndicators, setSelectedIndicators] = useState<string[]>([]);
  const [hoverData, setHoverData] = useState<Record<string, string>>({});

  // Complete list of available indicators from the census_tracts table
  const indicators = [
    "poverty_rate",
    "median_income",
    "population",
    "total_population",
    "below_poverty_level",
    "at_or_above_poverty_level",
    "total_population_one_race",
    "white_alone",
    "black_or_african_american_alone",
    "american_indian_alaska_native_alone",
    "asian_alone",
    "native_hawaiian_pacific_islander_alone",
    "some_other_race_alone",
    "two_or_more_races",
    "household_relationship",
    "family_type_children",
    "educational_attainment",
    "poverty_by_family_type",
    "disability_sex_age",
    "household_income",
    "food_stamps",
    "food_stamps_snap",
    "employment_16_plus",
    "occupants_per_room",
    "rooms_in_units",
    "housing_cost_percentage",
    "health_insurance",
    "internet_subscriptions",
    "field_bachelors"
  ];

  // Format indicator names for display
  const formatIndicatorName = (indicator: string) => {
    return indicator
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  const handleIndicatorSelect = (value: string) => {
    if (!selectedIndicators.includes(value)) {
      setSelectedIndicators(prev => [...prev, value]);
    }
  };

  return (
    <div className="flex h-screen bg-background">
      <div className={`relative bg-card border-r border-border transition-all duration-300 ${sidebarOpen ? 'w-80' : 'w-0'}`}>
        <Button
          variant="ghost"
          size="icon"
          className="absolute -right-4 top-2 z-50"
          onClick={toggleSidebar}
        >
          {sidebarOpen ? <ChevronLeft /> : <ChevronRight />}
        </Button>
        
        {sidebarOpen && (
          <div className="p-4 animate-fade-in">
            <CsvUploader />
            
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-lg">Select Indicators</CardTitle>
              </CardHeader>
              <CardContent>
                <Select onValueChange={handleIndicatorSelect}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose indicators..." />
                  </SelectTrigger>
                  <SelectContent>
                    {indicators.map((indicator) => (
                      <SelectItem key={indicator} value={indicator}>
                        {formatIndicatorName(indicator)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Selected Area Data</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px]">
                  <div className="space-y-4">
                    {selectedIndicators.map((indicator) => (
                      <div key={indicator} className="p-4 rounded-lg bg-accent/5">
                        <h3 className="font-medium text-sm text-foreground/80">
                          {formatIndicatorName(indicator)}
                        </h3>
                        <p className="text-2xl font-bold text-accent mt-1">
                          {hoverData[indicator] || "N/A"}
                        </p>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      <div className="flex-1">
        <div className="h-full">
          <Map 
            selectedIndicators={selectedIndicators}
            onHoverData={setHoverData}
          />
        </div>
      </div>
    </div>
  );
};

export default Index;