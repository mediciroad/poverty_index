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
  const [selectedIndicators, setSelectedIndicators] = useState<string[]>(METRICS);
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
                <div className="mb-4 flex flex-wrap gap-2">
                  {selectedIndicators.map((indicator) => (
                    <Badge 
                      key={indicator} 
                      variant="secondary"
                      className="flex items-center gap-1"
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
                  <SelectTrigger className="w-full bg-white">
                    <SelectValue placeholder="Choose indicators..." />
                  </SelectTrigger>
                  <SelectContent className="bg-white border border-gray-200 shadow-lg">
                    <div className="p-2 text-sm font-semibold text-gray-500">Metrics</div>
                    {METRICS.map((metric) => (
                      <SelectItem 
                        key={metric} 
                        value={metric}
                        className="hover:bg-gray-100"
                      >
                        {metric}
                      </SelectItem>
                    ))}
                    <div className="p-2 text-sm font-semibold text-gray-500 border-t mt-2">Indicators</div>
                    {INDICATORS.map((indicator) => (
                      <SelectItem 
                        key={indicator} 
                        value={indicator}
                        className="hover:bg-gray-100"
                      >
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
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-semibold mb-3 text-sm text-foreground/80">Metrics</h3>
                      <div className="space-y-4">
                        {METRICS.filter(m => selectedIndicators.includes(m)).map((metric) => (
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
                    
                    <div>
                      <h3 className="font-semibold mb-3 text-sm text-foreground/80">Selected Indicators</h3>
                      <div className="space-y-4">
                        {INDICATORS.filter(i => selectedIndicators.includes(i)).map((indicator) => (
                          <div key={indicator} className="p-4 rounded-lg bg-accent/5">
                            <h4 className="font-medium text-sm text-foreground/80">
                              {indicator}
                            </h4>
                            <p className="text-2xl font-bold text-accent mt-1">
                              {hoverData[indicator] || "N/A"}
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