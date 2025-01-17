import { useState } from 'react';
import mapboxgl from 'mapbox-gl';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { VALID_COLUMNS, METRICS, INDICATORS } from '../constants';

export const useMapData = (map: mapboxgl.Map | null, selectedIndicators: string[]) => {
  const [loading, setLoading] = useState(false);

  const fetchAndUpdateData = async () => {
    if (!map) return;
    
    try {
      setLoading(true);
      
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

      const { data: response, error } = await supabase.functions.invoke('get-census-data', {
        body: {
          selectedColumns: columnsToFetch,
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
        const totalPopulation = parseFloat(feature.properties['Total population']) || 1;
        
        // Calculate percentages for each indicator
        selectedIndicatorsOnly.forEach(indicator => {
          const value = parseFloat(feature.properties[indicator]) || 0;
          feature.properties[indicator] = ((value / totalPopulation) * 100).toFixed(1) + '%';
        });
        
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

        // Convert metrics to percentages where applicable
        selectedMetrics.forEach(metric => {
          if (!(metric in feature.properties)) {
            feature.properties[metric] = '0%';
          } else if (metric !== 'Neighborhood' && metric !== 'dc_hpn_name') {
            const value = parseFloat(feature.properties[metric]) || 0;
            feature.properties[metric] = ((value / totalPopulation) * 100).toFixed(1) + '%';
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
      }

    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to update map data');
    } finally {
      setLoading(false);
    }
  };

  return { loading, fetchAndUpdateData };
};