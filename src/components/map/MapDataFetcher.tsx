import { useEffect } from 'react';
import mapboxgl from 'mapbox-gl';
import { useMapData } from './hooks/useMapData';
import { MapLoadingIndicator } from './components/MapLoadingIndicator';

interface MapDataFetcherProps {
  map: mapboxgl.Map;
  selectedIndicators: string[];
}

export const MapDataFetcher = ({ map, selectedIndicators }: MapDataFetcherProps) => {
  const { loading, fetchAndUpdateData } = useMapData(map, selectedIndicators);

  useEffect(() => {
    fetchAndUpdateData();
  }, [map, selectedIndicators]);

  return <MapLoadingIndicator loading={loading} />;
};