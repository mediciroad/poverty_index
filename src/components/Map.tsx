import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { supabase } from '@/integrations/supabase/client';
import { Feature, FeatureCollection, Polygon } from 'geojson';
import { toast } from 'sonner';

interface MapProps {
  selectedIndicators?: string[];
}

interface CensusTractProperties {
  TRACT: string;
  poverty_rate: number;
  median_income: number;
  population: number;
  sum?: number;
  hover_string?: string;
}

const Map = ({ selectedIndicators = [] }: MapProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<mapboxgl.Map | null>(null);
  const [mapboxToken, setMapboxToken] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const fetchAndUpdateData = async () => {
    if (!mapInstance.current) return;
    
    try {
      setLoading(true);
      
      const { data, error } = await supabase.functions.invoke('get-census-data', {
        body: {
          selectedColumns: selectedIndicators,
          selections: []  // Add selections here if implementing selection feature
        }
      });

      if (error) throw error;

      // Update the choropleth layer
      const source = mapInstance.current.getSource('dc-census-tracts');
      if (source && 'setData' in source) {
        (source as mapboxgl.GeoJSONSource).setData(data.data);
      }

      // Update the color expression based on the sum values
      mapInstance.current.setPaintProperty('dc-census-tracts-fill', 'fill-color', [
        'interpolate',
        ['linear'],
        ['get', 'sum'],
        0,
        '#f7fbff',
        data.statistics.max,
        '#08306b'
      ]);

    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to update map data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!mapContainer.current) return;

    if (mapInstance.current) {
      mapInstance.current.remove();
      mapInstance.current = null;
    }

    if (mapboxToken) {
      try {
        mapboxgl.accessToken = mapboxToken;
        
        const map = new mapboxgl.Map({
          container: mapContainer.current,
          style: 'mapbox://styles/mapbox/dark-v11',
          center: [-77.0369, 38.9072],
          zoom: 11,
          pitch: 45,
        });

        map.addControl(
          new mapboxgl.NavigationControl({
            visualizePitch: true,
          }),
          'top-right'
        );

        map.on('load', () => {
          map.addSource('dc-census-tracts', {
            type: 'geojson',
            data: {
              type: 'FeatureCollection',
              features: []
            }
          });

          map.addLayer({
            id: 'dc-census-tracts-fill',
            type: 'fill',
            source: 'dc-census-tracts',
            paint: {
              'fill-color': [
                'interpolate',
                ['linear'],
                ['get', 'sum'],
                0,
                '#f7fbff',
                1,
                '#08306b'
              ],
              'fill-opacity': 0.7
            }
          });

          map.addLayer({
            id: 'dc-census-tracts-outline',
            type: 'line',
            source: 'dc-census-tracts',
            paint: {
              'line-color': '#ffffff',
              'line-width': 0.5
            }
          });

          // Initial data fetch
          fetchAndUpdateData();
        });

        mapInstance.current = map;
      } catch (error) {
        console.error('Error initializing map:', error);
        toast.error('Failed to initialize map');
      }
    }

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [mapboxToken]);

  // Fetch new data when indicators change
  useEffect(() => {
    if (mapboxToken && selectedIndicators.length > 0) {
      fetchAndUpdateData();
    }
  }, [selectedIndicators]);

  return (
    <div className="relative w-full h-full min-h-[600px]">
      {!mapboxToken && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <input
            type="text"
            placeholder="Enter your Mapbox token"
            className="w-96 px-4 py-2 border rounded"
            onChange={(e) => setMapboxToken(e.target.value)}
          />
        </div>
      )}
      {loading && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-background/50">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      )}
      <div ref={mapContainer} className="absolute inset-0 rounded-lg shadow-lg" />
    </div>
  );
};

export default Map;