import { useEffect } from 'react';
import mapboxgl from 'mapbox-gl';

interface MapLayersProps {
  map: mapboxgl.Map;
}

export const MapLayers = ({ map }: MapLayersProps) => {
  useEffect(() => {
    console.log('Initializing map layers');
    
    if (!map.getSource('dc-census-tracts')) {
      console.log('Adding source to map');
      map.addSource('dc-census-tracts', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: []
        },
        promoteId: 'tract_id' // This is crucial for feature state to work
      });
    }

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
    }

    if (!map.getLayer('dc-census-tracts-outline')) {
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

    return () => {
      console.log('Cleaning up map layers');
      // Check if map is still available
      if (!map || !map.getStyle()) return;

      // Only remove layers if they exist
      if (map.getLayer('dc-census-tracts-fill')) {
        map.removeLayer('dc-census-tracts-fill');
      }
      if (map.getLayer('dc-census-tracts-outline')) {
        map.removeLayer('dc-census-tracts-outline');
      }
      // Only remove source if it exists and after removing dependent layers
      if (map.getSource('dc-census-tracts')) {
        map.removeSource('dc-census-tracts');
      }
    };
  }, [map]);

  return null;
};