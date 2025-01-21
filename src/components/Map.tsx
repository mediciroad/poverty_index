import React, { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { toast } from "@/hooks/use-toast";
import { MapControls } from './map/MapControls';
import { MapLayers } from './map/MapLayers';
import { MapInteractions } from './map/MapInteractions';
import { MapDataFetcher } from './map/MapDataFetcher';
import { MapLegend } from './map/MapLegend';

interface MapProps {
  selectedIndicators?: string[];
  onHoverData?: (data: Record<string, string>) => void;
}

const Map = ({ selectedIndicators = [], onHoverData }: MapProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<mapboxgl.Map | null>(null);

  useEffect(() => {
    if (!mapContainer.current) return;

    if (mapInstance.current) {
      mapInstance.current.remove();
      mapInstance.current = null;
    }

    try {
      mapboxgl.accessToken = 'pk.eyJ1IjoiY2NsYXJrZTQxMSIsImEiOiJjbGczdHBnN3owYjZwM21yM2M0YzkwaXYxIn0.ssNi-lo4rhCOj5wQQ6_RTQ';
      
      const map = new mapboxgl.Map({
        container: mapContainer.current,
        style: 'mapbox://styles/mapbox/dark-v11',
        center: [-77.0369, 38.9072], // Washington DC coordinates
        zoom: 11.5,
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

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full">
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
          <MapLegend selectedIndicators={selectedIndicators} />
        </>
      )}
    </div>
  );
};

export default Map;