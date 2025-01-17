import { useEffect } from 'react';
import mapboxgl from 'mapbox-gl';
import { Feature, FeatureCollection } from 'geojson';

interface MapLayersProps {
  map: mapboxgl.Map;
}

export const MapLayers = ({ map }: MapLayersProps) => {
  useEffect(() => {
    map.addSource('dc-census-tracts', {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: []
      }
    });

    map.addLayer({
      id: 'dc-census-tracts-fill',
      type: 'fill',
      source: 'dc-census-tracts',
      paint: {
        'fill-color': '#f7fbff',
        'fill-opacity': [
          'case',
          ['boolean', ['feature-state', 'hover'], false],
          0.9,
          0.7
        ]
      }
    });

    map.addLayer({
      id: 'dc-census-tracts-outline',
      type: 'line',
      source: 'dc-census-tracts',
      paint: {
        'line-color': '#ffffff',
        'line-width': 0.5
      }
    });
  }, [map]);

  return null;
};