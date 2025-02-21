
import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { toast } from "@/hooks/use-toast";
import { MapControls } from './map/MapControls';
import { MapLayers } from './map/MapLayers';
import { MapInteractions } from './map/MapInteractions';
import { MapDataFetcher } from './map/MapDataFetcher';
import { MapLegend } from './map/MapLegend';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

interface MapProps {
  selectedIndicators?: string[];
  onHoverData?: (data: Record<string, string>) => void;
}

const Map = ({ selectedIndicators = [], onHoverData }: MapProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<mapboxgl.Map | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);

  useEffect(() => {
    const initMap = () => {
      if (!mapContainer.current) {
        console.error('Map container not found');
        return;
      }

      // Log container dimensions
      console.log('Map container dimensions:', {
        width: mapContainer.current.offsetWidth,
        height: mapContainer.current.offsetHeight,
        clientWidth: mapContainer.current.clientWidth,
        clientHeight: mapContainer.current.clientHeight
      });

      // Check if WebGL is supported
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      
      if (!gl) {
        setMapError('WebGL is not supported in your browser. Please enable hardware acceleration or try a different browser.');
        return;
      }

      try {
        console.log('Initializing map...');
        mapboxgl.accessToken = 'pk.eyJ1IjoiY2NsYXJrZTQxMSIsImEiOiJjbGczdHBnN3owYjZwM21yM2M0YzkwaXYxIn0.ssNi-lo4rhCOj5wQQ6_RTQ';
        
        // If there's an existing map instance, remove it
        if (mapInstance.current) {
          mapInstance.current.remove();
          mapInstance.current = null;
        }

        const map = new mapboxgl.Map({
          container: mapContainer.current,
          style: 'mapbox://styles/mapbox/dark-v11',
          center: [-77.0369, 38.9072], // Washington DC coordinates
          zoom: 11.5,
          pitch: 45,
          failIfMajorPerformanceCaveat: false,
          preserveDrawingBuffer: true
        });

        map.on('load', () => {
          console.log('Map loaded successfully');
          mapInstance.current = map;
          setMapError(null);

          // Force a resize after map load
          setTimeout(() => {
            map.resize();
            console.log('Map resized');
          }, 100);
        });

        map.on('error', (e) => {
          console.error('Map error:', e);
          setMapError('Error loading map: ' + e.error.message);
        });

        map.on('styledata', () => {
          console.log('Map style loaded');
        });

      } catch (error) {
        console.error('Error initializing map:', error);
        setMapError(error instanceof Error ? error.message : 'Failed to initialize map');
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to initialize map"
        });
      }
    };

    // Add a small delay to ensure container is properly sized
    setTimeout(initMap, 0);

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  if (mapError) {
    return (
      <Alert variant="destructive" className="m-4">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          {mapError}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="relative w-full h-full min-h-[400px] bg-secondary/5"> {/* Added min-height and background */}
      <div 
        ref={mapContainer} 
        className="absolute inset-0 rounded-lg shadow-lg"
        style={{ minHeight: '400px' }} // Ensure minimum height
      />
      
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
