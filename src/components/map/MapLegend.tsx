import React from 'react';

interface MapLegendProps {
  selectedIndicators: string[];
}

export const MapLegend = ({ selectedIndicators }: MapLegendProps) => {
  // Create array from 0 to number of selected indicators
  const legendItems = Array.from({ length: selectedIndicators.length + 1 }, (_, i) => i);

  return (
    <div className="absolute bottom-4 right-4 bg-background/80 backdrop-blur-sm p-4 rounded-lg shadow-lg border border-border">
      <h3 className="text-sm font-medium mb-2 text-foreground">Number of Indicators</h3>
      <div className="space-y-2">
        {legendItems.map((count) => (
          <div key={count} className="flex items-center gap-2">
            <div
              className={`w-4 h-4 rounded ${
                count === 0
                  ? 'bg-[#e2e8f0]'
                  : count === 1
                  ? 'bg-[#93c5fd]'
                  : count === 2
                  ? 'bg-[#3b82f6]'
                  : count === 3
                  ? 'bg-[#1d4ed8]'
                  : 'bg-[#1e3a8a]'
              }`}
            />
            <span className="text-sm text-foreground">
              {count} {count === 1 ? 'Indicator' : 'Indicators'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};