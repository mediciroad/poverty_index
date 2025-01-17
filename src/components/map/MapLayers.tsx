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
          'case',
          ['==', ['get', 'sum'], null],
          '#e2e8f0', // default color when sum is null
          [
            'interpolate',
            ['linear'],
            ['get', 'sum'],
            0, '#e2e8f0',
            100, '#6baed6',
            500, '#3182bd',
            1000, '#08519c',
            5000, '#08306b'
          ]
        ],
        'fill-opacity': 0.8
      }
    });

    // Add outline layer for census tracts with bright red color
    map.addLayer({
      id: 'dc-census-tracts-outline',
      type: 'line',
      source: 'dc-census-tracts',
      paint: {
        'line-color': '#ff0000',  // Bright red
        'line-width': 2  // Thicker line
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