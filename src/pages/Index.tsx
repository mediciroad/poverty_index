import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChevronLeft, ChevronRight } from "lucide-react";

const Index = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedIndicators, setSelectedIndicators] = useState<string[]>([]);
  const [hoverData, setHoverData] = useState<Record<string, string>>({});

  // Placeholder data - replace with your actual data
  const indicators = [
    "Household SSI",
    "Public Assistance",
    "Health Insurance Coverage",
    "Food Stamps Received"
  ];

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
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
                <Select>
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
                <Button className="w-full mt-4">Apply</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Selected Area Data</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px]">
                  <div className="space-y-4">
                    {indicators.map((indicator) => (
                      <div key={indicator} className="p-4 rounded-lg bg-accent/5">
                        <h3 className="font-medium text-sm text-foreground/80">{indicator}</h3>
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

      {/* Main Content */}
      <div className="flex-1 p-6">
        <div className="bg-card rounded-lg shadow-lg h-full">
          {/* This div will hold your Plotly map */}
          <div id="plotly-div" className="w-full h-full"></div>
        </div>
      </div>
    </div>
  );
};

export default Index;