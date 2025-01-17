import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Map from "@/components/Map";
import { METRICS, INDICATORS } from "@/components/map/constants";

const Index = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedIndicators, setSelectedIndicators] = useState<string[]>([]);
  const [hoverData, setHoverData] = useState<Record<string, string>>({});

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  const handleIndicatorSelect = (value: string) => {
    if (!selectedIndicators.includes(value)) {
      setSelectedIndicators(prev => [...prev, value]);
    }
  };

  const removeIndicator = (indicator: string) => {
    setSelectedIndicators(prev => prev.filter(i => i !== indicator));
  };

  return (
    <div className="flex h-screen bg-background">
      {/* Metrics Section - Now at the top */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-card border-b border-border p-4">
        <div className="max-w-full mx-auto">
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-3 text-sm text-foreground/80">Metrics</h3>
              <div className="flex flex-wrap gap-4">
                {METRICS.map((metric) => (
                  <div key={metric} className="p-4 rounded-lg bg-accent/5 flex-1 min-w-[200px]">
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
        </div>
      </div>

      {/* Sidebar */}
      <div className={`relative bg-card border-r border-border transition-all duration-300 ${sidebarOpen ? 'w-80' : 'w-0'}`}>
        <Button
          variant="ghost"
          size="icon"
          className="absolute -right-4 top-20 z-50"
          onClick={toggleSidebar}
        >
          {sidebarOpen ? <ChevronLeft /> : <ChevronRight />}
        </Button>
        
        {sidebarOpen && (
          <div className="p-4 animate-fade-in mt-32"> {/* Adjusted margin-top to account for the metrics section */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Selected Area Data</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px]">
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-semibold mb-3 text-sm text-foreground/80">Indicators</h3>
                      <div className="space-y-4">
                        {selectedIndicators.map((indicator) => (
                          <Badge 
                            key={indicator} 
                            variant="secondary"
                            className="flex items-center gap-1 px-3 py-1 bg-secondary text-secondary-foreground whitespace-nowrap"
                          >
                            {indicator}
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-4 w-4 p-0 hover:bg-transparent"
                              onClick={() => removeIndicator(indicator)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </Badge>
                        ))}
                      </div>
                      <Select onValueChange={handleIndicatorSelect}>
                        <SelectTrigger className="w-full mt-2 bg-card border-secondary">
                          <SelectValue placeholder="Add indicator..." />
                        </SelectTrigger>
                        <SelectContent className="bg-card border border-border shadow-lg">
                          {INDICATORS.map((indicator) => (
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
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      <div className="flex-1 mt-32"> {/* Adjusted margin-top to account for the metrics section */}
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