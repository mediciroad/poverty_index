import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { supabase } from "@/integrations/supabase/client";
import { MapDataFetcher } from './map/MapDataFetcher';
import { MapLoadingIndicator } from './map/components/MapLoadingIndicator';

interface MapProps {
  selectedIndicators: string[];
  onHoverData: (data: Record<string, string>) => void;
}

const Map: React.FC<MapProps> = ({ selectedIndicators, onHoverData }) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initializeMap = async () => {
      try {
        setLoading(true);
        console.log('Fetching Mapbox token...');
        
        const { data, error } = await supabase.functions.invoke('get-mapbox-token', {
          method: 'GET'
        });

        if (error) {
          console.error('Error fetching Mapbox token:', error);
          setError('Failed to load map: Could not get access token');
          setLoading(false);
          return;
        }

        if (!data?.token) {
          console.error('No token received from edge function');
          setError('Failed to load map: Invalid access token');
          setLoading(false);
          return;
        }

        console.log('Mapbox token received, initializing map...');
        mapboxgl.accessToken = data.token;

        if (!mapContainer.current) return;

        map.current = new mapboxgl.Map({
          container: mapContainer.current,
          style: 'mapbox://styles/mapbox/light-v11',
          center: [-77.0369, 38.9072], // Washington DC
          zoom: 12
        });

        map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

        map.current.on('load', () => {
          console.log('Map loaded successfully');
          setLoading(false);
        });

      } catch (err) {
        console.error('Error initializing map:', err);
        setError('Failed to initialize map');
        setLoading(false);
      }
    };

    initializeMap();

    return () => {
      if (map.current) {
        map.current.remove();
      }
    };
  }, []);

  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-background/50 text-foreground">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainer} className="absolute inset-0" />
      <MapLoadingIndicator loading={loading} />
      {map.current && <MapDataFetcher map={map.current} selectedIndicators={selectedIndicators} />}
    </div>
  );
};

export default Map;