import React, { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { dcCensusTractsData } from '../data/dcCensusTracts';
import { Feature, FeatureCollection, Polygon } from 'geojson';

interface MapProps {
  selectedIndicators?: string[];
}

interface CensusTractProperties {
  TRACT: string;
  poverty_rate: number;
  median_income: number;
  population: number;
}

const Map = ({ selectedIndicators = [] }: MapProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<mapboxgl.Map | null>(null);
  const [mapboxToken, setMapboxToken] = React.useState<string>('');

  useEffect(() => {
    if (!mapContainer.current) return;

    // Cleanup previous instance if it exists
    if (mapInstance.current) {
      mapInstance.current.remove();
      mapInstance.current = null;
    }

    // Initialize map only if we have a token
    if (mapboxToken) {
      try {
        mapboxgl.accessToken = mapboxToken;
        
        const map = new mapboxgl.Map({
          container: mapContainer.current,
          style: 'mapbox://styles/mapbox/dark-v11',
          center: [-77.0369, 38.9072], // Washington DC coordinates
          zoom: 11,
          pitch: 45,
        });

        map.addControl(
          new mapboxgl.NavigationControl({
            visualizePitch: true,
          }),
          'top-right'
        );

        // Add source and layer when the map loads
        map.on('load', () => {
          // Add source for DC census tracts
          map.addSource('dc-census-tracts', {
            type: 'geojson',
            data: dcCensusTractsData as FeatureCollection<Polygon, CensusTractProperties>
          });

          // Add the choropleth layer
          map.addLayer({
            id: 'dc-census-tracts-fill',
            type: 'fill',
            source: 'dc-census-tracts',
            paint: {
              'fill-color': [
                'interpolate',
                ['linear'],
                ['get', 'poverty_rate'],
                0,
                '#f7fbff',
                0.5,
                '#08306b'
              ],
              'fill-opacity': 0.7
            }
          });

          // Add outline layer
          map.addLayer({
            id: 'dc-census-tracts-outline',
            type: 'line',
            source: 'dc-census-tracts',
            paint: {
              'line-color': '#ffffff',
              'line-width': 0.5
            }
          });

          // Add hover effect
          map.on('mousemove', 'dc-census-tracts-fill', (e) => {
            if (e.features && e.features.length > 0) {
              map.getCanvas().style.cursor = 'pointer';
              const feature = e.features[0] as Feature<Polygon, CensusTractProperties>;
              const properties = feature.properties;
              console.log('Hover data:', properties);
            }
          });

          map.on('mouseleave', 'dc-census-tracts-fill', () => {
            map.getCanvas().style.cursor = '';
          });
        });

        mapInstance.current = map;
      } catch (error) {
        console.error('Error initializing map:', error);
      }
    }

    // Cleanup function
    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [mapboxToken, selectedIndicators]);

  return (
    <div className="relative w-full h-full min-h-[600px]">
      {!mapboxToken && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <input
            type="text"
            placeholder="Enter your Mapbox token"
            className="w-96 px-4 py-2 border rounded"
            onChange={(e) => setMapboxToken(e.target.value)}
          />
        </div>
      )}
      <div ref={mapContainer} className="absolute inset-0 rounded-lg shadow-lg" />
    </div>
  );
};

export default Map;