
import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { toast } from "@/hooks/use-toast";
import { MapControls } from './map/MapControls';
import { MapLayers } from './map/MapLayers';
import { MapInteractions } from './map/MapInteractions';
import { MapDataFetcher } from './map/MapDataFetcher';
import { MapLegend } from './map/MapLegend';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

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

      // Check if WebGL is supported
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      
      if (!gl) {
        setMapError('webgl-not-supported');
        return;
      }

      try {
        mapboxgl.accessToken = 'pk.eyJ1IjoiY2NsYXJrZTQxMSIsImEiOiJjbGczdHBnN3owYjZwM21yM2M0YzkwaXYxIn0.ssNi-lo4rhCOj5wQQ6_RTQ';
        
        if (mapInstance.current) {
          mapInstance.current.remove();
          mapInstance.current = null;
        }

        const map = new mapboxgl.Map({
          container: mapContainer.current,
          style: 'mapbox://styles/mapbox/dark-v11',
          center: [-77.0369, 38.9072],
          zoom: 11.5,
          pitch: 45,
          failIfMajorPerformanceCaveat: true,
          preserveDrawingBuffer: true
        });

        map.on('load', () => {
          console.log('Map loaded successfully');
          mapInstance.current = map;
          setMapError(null);
        });

        map.on('error', (e) => {
          console.error('Map error:', e);
          setMapError('Error loading map: ' + e.error.message);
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

    initMap();

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  const getHelpContent = () => {
    if (mapError === 'webgl-not-supported') {
      return (
        <Alert variant="destructive" className="m-4">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>WebGL is not supported in your browser</AlertTitle>
          <AlertDescription className="mt-2">
            <p className="mb-4">This could be because:</p>
            <ul className="list-disc pl-6 mb-4 space-y-2">
              <li>Hardware acceleration is disabled in your browser</li>
              <li>Your graphics drivers need to be updated</li>
              <li>Your browser doesn't support WebGL</li>
            </ul>
            <p className="mb-4">To fix this:</p>
            <ol className="list-decimal pl-6 space-y-2">
              <li>Enable hardware acceleration in your browser settings</li>
              <li>Update your graphics drivers</li>
              <li>Try a different modern browser (Chrome, Firefox, or Edge)</li>
            </ol>
            <div className="mt-4">
              <Button
                variant="outline"
                onClick={() => window.location.reload()}
                className="mr-2"
              >
                Reload page
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      );
    }

    return (
      <Alert variant="destructive" className="m-4">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          {mapError}
        </AlertDescription>
      </Alert>
    );
  };

  if (mapError) {
    return getHelpContent();
  }

  return (
    <div className="relative w-full h-full min-h-[400px] bg-secondary/5">
      <div 
        ref={mapContainer} 
        className="absolute inset-0 rounded-lg shadow-lg"
        style={{ minHeight: '400px' }}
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
