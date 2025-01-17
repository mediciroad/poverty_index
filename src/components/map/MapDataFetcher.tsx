import { useEffect, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { VALID_COLUMNS } from './constants';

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
        
        if (validIndicators.length === 0) {
          toast.error('Please select valid indicators');
          return;
        }

        console.log('Fetching data for indicators:', validIndicators);

        const { data: response, error } = await supabase.functions.invoke('get-census-data', {
          body: {
            selectedColumns: validIndicators,
            selections: []
          }
        });

        if (error) throw error;

        console.log('Received data:', response);

        const source = map.getSource('dc-census-tracts');
        if (source && 'setData' in source) {
          console.log('Updating map source with data');
          (source as mapboxgl.GeoJSONSource).setData(response.data);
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