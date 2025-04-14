
import { useEffect } from 'react';
import mapboxgl from 'mapbox-gl';
import { useMapData } from './hooks/useMapData';
import { MapLoadingIndicator } from './components/MapLoadingIndicator';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MapDataFetcherProps {
  map: mapboxgl.Map;
  selectedIndicators: string[];
}

export const MapDataFetcher = ({ map, selectedIndicators }: MapDataFetcherProps) => {
  const { loading, error, fetchAndUpdateData } = useMapData(map, selectedIndicators);

  useEffect(() => {
    fetchAndUpdateData();
  }, [map, selectedIndicators]);

  if (error) {
    return (
      <Alert variant="destructive" className="absolute bottom-4 left-4 right-4 z-50 bg-background/90 backdrop-blur-sm">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Database Connection Error</AlertTitle>
        <AlertDescription className="mt-2">
          <p className="mb-4">We're having trouble connecting to the database. This could be because:</p>
          <ul className="list-disc pl-6 mb-4 space-y-2">
            <li>The database service is temporarily unavailable</li>
            <li>Network connectivity issues</li>
            <li>The Supabase Edge Function is experiencing problems</li>
          </ul>
          <div className="mt-4">
            <Button
              variant="outline"
              onClick={() => fetchAndUpdateData()}
              className="mr-2"
            >
              Try Again
            </Button>
          </div>
        </AlertDescription>
      </Alert>
    );
  }

  return <MapLoadingIndicator loading={loading} />;
};
