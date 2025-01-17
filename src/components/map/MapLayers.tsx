import { useEffect } from 'react';
import mapboxgl from 'mapbox-gl';

interface MapLayersProps {
  map: mapboxgl.Map;
}

export const MapLayers = ({ map }: MapLayersProps) => {
  useEffect(() => {
    // Add source with empty features initially
    map.addSource('dc-census-tracts', {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: []
      }
    });

    // Add fill layer for census tracts
    map.addLayer({
      id: 'dc-census-tracts-fill',
      type: 'fill',
      source: 'dc-census-tracts',
      paint: {
        'fill-color': [
          'interpolate',
          ['linear'],
          ['get', 'sum'],
          0, '#e2e8f0',  // Default color
          100, '#93c5fd',  // Light blue
          500, '#3b82f6',  // Medium blue
          1000, '#1d4ed8', // Dark blue
          5000, '#1e3a8a'  // Very dark blue
        ],
        'fill-opacity': 0.7
      }
    });

    // Add outline layer for census tracts
    map.addLayer({
      id: 'dc-census-tracts-outline',
      type: 'line',
      source: 'dc-census-tracts',
      paint: {
        'line-color': '#ef4444',  // Red outline
        'line-width': 1.5
      }
    });

    return () => {
      if (map.getLayer('dc-census-tracts-fill')) {
        map.removeLayer('dc-census-tracts-fill');
      }
      if (map.getLayer('dc-census-tracts-outline')) {
        map.removeLayer('dc-census-tracts-outline');
      }
      if (map.getSource('dc-census-tracts')) {
        map.removeSource('dc-census-tracts');
      }
    };
  }, [map]);

  return null;
};