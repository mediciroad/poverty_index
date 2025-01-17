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
        }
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
              ['/', ['coalesce', ['get', 'sum'], 0], ['max', 1, ['max', ['coalesce', ['get', 'sum'], 0]]]], // Normalize by max value
              0, '#e2e8f0',  // Light gray for zero values
              0.25, '#93c5fd', // Light blue at 25% of max
              0.5, '#3b82f6', // Medium blue at 50% of max
              0.75, '#1d4ed8', // Dark blue at 75% of max
              1, '#1e3a8a'  // Very dark blue at max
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