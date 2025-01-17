import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Map from "@/components/Map";

const Index = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedIndicators, setSelectedIndicators] = useState<string[]>([]);
  const [hoverData, setHoverData] = useState<Record<string, string>>({});

  // Complete list of available indicators from the demographic_data table
  const indicators = [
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
                        {indicator}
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
                          {indicator}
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