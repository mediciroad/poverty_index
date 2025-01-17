import { useEffect } from 'react';
import mapboxgl from 'mapbox-gl';

interface MapLayersProps {
  map: mapboxgl.Map;
}

export const MapLayers = ({ map }: MapLayersProps) => {
  useEffect(() => {
    console.log('Initializing map layers');
    
    // Wait for map to be loaded before adding source and layers
    const initLayers = () => {
      if (!map.getSource('dc-census-tracts')) {
        console.log('Adding source to map');
        map.addSource('dc-census-tracts', {
          type: 'geojson',
          data: {
            type: 'FeatureCollection',
            features: []
          }
        });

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
                1, '#93c5fd', // Light blue at 1 indicator
                2, '#3b82f6', // Medium blue at 2 indicators
                3, '#1d4ed8', // Dark blue at 3 indicators
                4, '#1e3a8a'  // Very dark blue at 4 indicators
              ],
              '#64748b'  // Default color for tracts with no data
            ],
            'fill-opacity': [
              'case',
              ['boolean', ['feature-state', 'hover'], false],
              0.8,
              ['boolean', ['feature-state', 'selected'], false],
              0.9,
              0.6
            ]
          }
        });

        console.log('Adding outline layer');
        map.addLayer({
          id: 'dc-census-tracts-outline',
          type: 'line',
          source: 'dc-census-tracts',
          paint: {
            'line-color': '#ef4444',
            'line-width': [
              'case',
              ['boolean', ['feature-state', 'hover'], false],
              3,
              ['boolean', ['feature-state', 'selected'], false],
              2.5,
              2
            ]
          }
        });
      }
    };

    if (map.loaded()) {
      initLayers();
    } else {
      map.on('load', initLayers);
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