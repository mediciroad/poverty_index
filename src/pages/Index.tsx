
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import Map from "@/components/Map";
import { METRICS, INDICATORS } from "@/components/map/constants";

const Index = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedIndicators, setSelectedIndicators] = useState<string[]>(["Neighborhood"]);
  const [hoverData, setHoverData] = useState<Record<string, string>>({});

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  const handleIndicatorSelect = (value: string) => {
    if (!selectedIndicators.includes(value)) {
      setSelectedIndicators(prev => [...prev, value]);
    }
  };

  const removeIndicator = (indicator: string) => {
    if (indicator === "Neighborhood") return; // Prevent removing Neighborhood
    setSelectedIndicators(prev => prev.filter(i => i !== indicator));
  };

  return (
    <div className="flex h-[calc(100vh-3rem)] bg-background"> {/* Removed overflow-hidden */}
      {/* Top bar with Add Indicator and Selected Indicators */}
      <div className="fixed top-12 left-0 right-0 z-50 bg-card border-b border-border">
        <div className="flex items-center p-2 gap-4">
          {/* Add Indicator Dropdown */}
          <div className="w-64 flex-shrink-0">
            <Select onValueChange={handleIndicatorSelect}>
              <SelectTrigger className="h-8 bg-card border-secondary">
                <SelectValue placeholder="Add indicator..." />
              </SelectTrigger>
              <SelectContent className="bg-card border border-border shadow-lg">
                {INDICATORS.filter(indicator => indicator !== "Neighborhood").map((indicator) => (
                  <SelectItem 
                    key={indicator} 
                    value={indicator}
                    className="hover:bg-accent/10"
                  >
                    {indicator}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          {/* Selected Indicators Cards */}
          <div className="flex-1 overflow-x-auto">
            <div className="flex gap-2">
              {selectedIndicators.map((indicator) => (
                <Card key={indicator} className="flex-shrink-0 bg-secondary/5 border-0 shadow-sm">
                  <CardHeader className="p-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      {indicator}
                      {indicator !== "Neighborhood" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-4 w-4 p-0 hover:bg-transparent"
                          onClick={() => removeIndicator(indicator)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-2 pt-0">
                    <div className="font-medium text-accent">
                      {hoverData[indicator] || "N/A"}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <div className={`relative bg-card border-r border-border transition-all duration-300 mt-[4.5rem] ${sidebarOpen ? 'w-80' : 'w-0'}`}>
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
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Selected Area Data</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[calc(100vh-12rem)]">
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-semibold mb-3 text-sm text-foreground/80">Metrics</h3>
                      <div className="space-y-4">
                        {METRICS.map((metric) => (
                          <div key={metric} className="p-4 rounded-lg bg-accent/5">
                            <h4 className="font-medium text-sm text-foreground/80">
                              {metric}
                            </h4>
                            <p className="text-2xl font-bold text-accent mt-1">
                              {hoverData[metric] || "N/A"}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      <div className="flex-1 mt-[4.5rem] relative"> {/* Added relative positioning */}
        <div className="absolute inset-0"> {/* Added absolute positioning for full height */}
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
