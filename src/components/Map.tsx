import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { toast } from "@/hooks/use-toast";
import { MapControls } from './map/MapControls';
import { MapLayers } from './map/MapLayers';
import { MapInteractions } from './map/MapInteractions';
import { MapDataFetcher } from './map/MapDataFetcher';
import { supabase } from '@/integrations/supabase/client';

interface MapProps {
  selectedIndicators?: string[];
  onHoverData?: (data: Record<string, string>) => void;
}

const Map = ({ selectedIndicators = [], onHoverData }: MapProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<mapboxgl.Map | null>(null);
  const [mapboxToken, setMapboxToken] = useState<string>('');

  useEffect(() => {
    const fetchMapboxToken = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const { data, error } = await supabase.functions.invoke('get-mapbox-token');
        if (!error && data?.token) {
          setMapboxToken(data.token);
        }
      }
    };

    fetchMapboxToken();
  }, []);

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
          center: [-77.0369, 38.9072], // Washington DC coordinates
          zoom: 11.5, // Increased zoom level
          pitch: 45,
        });

        map.on('load', () => {
          mapInstance.current = map;
        });

      } catch (error) {
        console.error('Error initializing map:', error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to initialize map"
        });
      }
    }

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [mapboxToken]);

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
      
      <div ref={mapContainer} className="absolute inset-0 rounded-lg shadow-lg" />
      
      {mapInstance.current && (
        <>
          <MapControls map={mapInstance.current} />
          <MapLayers map={mapInstance.current} />
          <MapInteractions 
            map={mapInstance.current}
            onHoverData={onHoverData}
            selectedIndicators={selectedIndicators}
          />
          <MapDataFetcher
            map={mapInstance.current}
            selectedIndicators={selectedIndicators}
          />
        </>
      )}
    </div>
  );
};

export default Map;