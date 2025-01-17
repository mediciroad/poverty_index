import { useEffect } from 'react';
import mapboxgl from 'mapbox-gl';

interface MapLayersProps {
  map: mapboxgl.Map;
}

export const MapLayers = ({ map }: MapLayersProps) => {
  useEffect(() => {
    console.log('Initializing map layers');
    
    // Add source with empty features initially
    if (!map.getSource('dc-census-tracts')) {
      console.log('Adding source to map');
      map.addSource('dc-census-tracts', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: []
        }
      });
    }

    // Add fill layer for census tracts if it doesn't exist
    if (!map.getLayer('dc-census-tracts-fill')) {
      console.log('Adding fill layer');
      map.addLayer({
        id: 'dc-census-tracts-fill',
        type: 'fill',
        source: 'dc-census-tracts',
        paint: {
          'fill-color': [
            'case',
            ['get', 'has_data'],
            [
              'interpolate',
              ['linear'],
              ['coalesce', ['get', 'sum'], 0],
              0, '#e2e8f0',  // Light gray for zero values
              1, '#93c5fd', // Light blue
              2, '#3b82f6', // Medium blue
              3, '#1d4ed8', // Dark blue
              4, '#1e3a8a'  // Very dark blue
            ],
            '#64748b'  // Default color for tracts with no data
          ],
          'fill-opacity': [
            'case',
            ['get', 'has_data'],
            0.7,
            0.3  // Lower opacity for tracts with no data
          ]
        }
      });
    }

    // Add outline layer for census tracts if it doesn't exist
    if (!map.getLayer('dc-census-tracts-outline')) {
      console.log('Adding outline layer');
      map.addLayer({
        id: 'dc-census-tracts-outline',
        type: 'line',
        source: 'dc-census-tracts',
        paint: {
          'line-color': '#ef4444',
          'line-width': 2
        }
      });
    }

    return () => {
      console.log('Cleaning up map layers');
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