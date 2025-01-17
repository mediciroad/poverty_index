import { useEffect } from 'react';
import mapboxgl from 'mapbox-gl';

interface MapControlsProps {
  map: mapboxgl.Map;
}

export const MapControls = ({ map }: MapControlsProps) => {
  useEffect(() => {
    map.addControl(
      new mapboxgl.NavigationControl({
        visualizePitch: true,
      }),
      'top-right'
    );
  }, [map]);

  return null;
};