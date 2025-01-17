import { useEffect, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { VALID_COLUMNS, METRICS, INDICATORS } from './constants';

interface MapDataFetcherProps {
  map: mapboxgl.Map;
  selectedIndicators: string[];
}

export const MapDataFetcher = ({ map, selectedIndicators }: MapDataFetcherProps) => {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchAndUpdateData = async () => {
      if (!map) return;
      
      try {
        setLoading(true);
        
        const validIndicators = selectedIndicators.filter(indicator => VALID_COLUMNS.includes(indicator));
        
        // Log selected indicators categorized by type
        const selectedMetrics = validIndicators.filter(indicator => METRICS.includes(indicator));
        const selectedIndicatorsOnly = validIndicators.filter(indicator => INDICATORS.includes(indicator));
        
        console.log('Selected Metrics:', selectedMetrics);
        console.log('Selected Indicators:', selectedIndicatorsOnly);
        
        if (validIndicators.length === 0) {
          console.log('No valid indicators selected');
          const source = map.getSource('dc-census-tracts');
          if (source && 'setData' in source) {
            console.log('Initializing map with empty features');
            (source as mapboxgl.GeoJSONSource).setData({
              type: 'FeatureCollection',
              features: []
            });
          }
          return;
        }

        console.log('Fetching data for indicators:', validIndicators);

        const { data: response, error } = await supabase.functions.invoke('get-census-data', {
          body: {
            selectedColumns: validIndicators,
            selections: []
          }
        });

        if (error) {
          console.error('Supabase function error:', error);
          throw error;
        }

        console.log('Raw response from Supabase:', response);
        
        if (!response?.data?.features) {
          console.error('Invalid response structure:', response);
          throw new Error('Invalid response structure');
        }

        // Log sums for each feature
        response.data.features.forEach((feature: any, index: number) => {
          const indicatorSum = selectedIndicatorsOnly.reduce((sum, indicator) => {
            const value = parseFloat(feature.properties[indicator]) || 0;
            return sum + value;
          }, 0);
          
          console.log(`Feature ${index} (Tract ${feature.properties.tract_id}) Indicator Sum:`, indicatorSum);
          console.log('Individual values:', selectedIndicatorsOnly.map(indicator => ({
            indicator,
            value: feature.properties[indicator]
          })));
        });

        // Update map source with the new data
        const source = map.getSource('dc-census-tracts');
        if (source && 'setData' in source) {
          console.log('Updating map source with data');
          (source as mapboxgl.GeoJSONSource).setData(response.data);
          console.log('Map source updated successfully');
        } else {
          console.error('Source not found or invalid');
        }

      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error('Failed to update map data');
      } finally {
        setLoading(false);
      }
    };

    fetchAndUpdateData();
  }, [map, selectedIndicators]);

  if (loading) {
    return (
      <div className="absolute inset-0 z-20 flex items-center justify-center bg-background/50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return null;
};