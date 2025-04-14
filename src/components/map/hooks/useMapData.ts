
import { useState } from 'react';
import mapboxgl from 'mapbox-gl';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { VALID_COLUMNS, METRICS, INDICATORS } from '../constants';

export const useMapData = (map: mapboxgl.Map | null, selectedIndicators: string[]) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAndUpdateData = async () => {
    if (!map) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const validIndicators = selectedIndicators.filter(indicator => 
        VALID_COLUMNS.includes(indicator)
      );
      
      // Always include all metrics, plus any selected indicators
      const selectedMetrics = METRICS;
      const selectedIndicatorsOnly = validIndicators.filter(indicator => 
        INDICATORS.includes(indicator)
      );
      
      console.log('Selected Metrics:', selectedMetrics);
      console.log('Selected Indicators:', selectedIndicatorsOnly);
      
      // Request ALL metrics plus selected indicators
      const columnsToFetch = [...selectedMetrics, ...selectedIndicatorsOnly];
      console.log('Fetching columns:', columnsToFetch);

      const { data: response, error: supabaseError } = await supabase.functions.invoke('get-census-data', {
        body: {
          selectedColumns: columnsToFetch,
          selections: []
        }
      });

      if (supabaseError) {
        console.error('Supabase function error:', supabaseError);
        setError('Database connection error. Please try again later.');
        toast.error('Failed to connect to the database');
        throw supabaseError;
      }

      console.log('Raw response from Supabase:', response);
      
      if (!response?.data?.features) {
        console.error('Invalid response structure:', response);
        setError('Invalid data received from the server');
        toast.error('Data format error');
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

        // Add sum to properties
        feature.properties.sum = indicatorSum;
        feature.properties.has_data = indicatorSum !== null;

        // Add all metrics to properties for hover/click display
        selectedMetrics.forEach(metric => {
          if (!(metric in feature.properties)) {
            feature.properties[metric] = 0;
          }
        });
      });

      // Update map source with the new data
      const source = map.getSource('dc-census-tracts');
      if (source && 'setData' in source) {
        console.log('Updating map source with data');
        (source as mapboxgl.GeoJSONSource).setData(response.data);
        console.log('Map source updated successfully');
      } else {
        console.error('Source not found or invalid');
        setError('Map source error');
      }

    } catch (error) {
      console.error('Error fetching data:', error);
      setError(error instanceof Error ? error.message : 'Failed to update map data');
      toast.error('Failed to update map data');
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, fetchAndUpdateData };
};
