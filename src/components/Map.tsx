import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { supabase } from '@/integrations/supabase/client';
import { Feature, FeatureCollection, Polygon } from 'geojson';
import { toast } from 'sonner';

interface MapProps {
  selectedIndicators?: string[];
  onHoverData?: (data: Record<string, string>) => void;
}

interface CensusTractProperties {
  tract_id: string;
  sum: number;
  hover_string: string;
  [key: string]: any;
}

// List of valid columns that match the backend
const VALID_COLUMNS = [
  'poverty_rate',
  'median_income',
  'population',
  'total_population',
  'below_poverty_level',
  'at_or_above_poverty_level',
  'total_population_one_race',
  'white_alone',
  'black_or_african_american_alone',
  'american_indian_alaska_native_alone',
  'asian_alone',
  'native_hawaiian_pacific_islander_alone',
  'some_other_race_alone',
  'two_or_more_races',
  'household_relationship',
  'family_type_children',
  'educational_attainment',
  'poverty_by_family_type',
  'disability_sex_age',
  'household_income',
  'food_stamps',
  'food_stamps_snap',
  'employment_16_plus',
  'occupants_per_room',
  'rooms_in_units',
  'housing_cost_percentage',
  'health_insurance',
  'internet_subscriptions',
  'field_bachelors'
];

const Map = ({ selectedIndicators = [], onHoverData }: MapProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<mapboxgl.Map | null>(null);
  const [mapboxToken, setMapboxToken] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const hoveredStateId = useRef<string | null>(null);

  const fetchAndUpdateData = async () => {
    if (!mapInstance.current) return;
    
    try {
      setLoading(true);
      
      // Filter out invalid columns before sending request
      const validIndicators = selectedIndicators.filter(indicator => VALID_COLUMNS.includes(indicator));
      
      if (validIndicators.length === 0) {
        toast.error('Please select valid indicators');
        return;
      }

      const { data: response, error } = await supabase.functions.invoke('get-census-data', {
        body: {
          selectedColumns: validIndicators,
          selections: []
        }
      });

      if (error) throw error;

      // Update the choropleth layer
      const source = mapInstance.current.getSource('dc-census-tracts');
      if (source && 'setData' in source) {
        (source as mapboxgl.GeoJSONSource).setData(response.data);
      }

      // Update the color expression based on the values
      mapInstance.current.setPaintProperty('dc-census-tracts-fill', 'fill-color', [
        'interpolate',
        ['linear'],
        ['get', 'sum'],
        response.statistics.min,
        '#f7fbff',
        response.statistics.max,
        '#08306b'
      ]);

    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to update map data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!mapContainer.current) return;

    if (mapInstance.current) {
      mapInstance.current.remove();
      mapInstance.current = null;
    }

    if (mapboxToken) {
      try {
        mapboxgl.accessToken = mapboxToken;
        
        const map = new mapboxgl.Map({
          container: mapContainer.current,
          style: 'mapbox://styles/mapbox/dark-v11',
          center: [-77.0369, 38.9072],
          zoom: 11,
          pitch: 45,
        });

        map.addControl(
          new mapboxgl.NavigationControl({
            visualizePitch: true,
          }),
          'top-right'
        );

        map.on('load', () => {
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

          // Add hover interaction
          map.on('mousemove', 'dc-census-tracts-fill', (e) => {
            if (e.features?.length && e.features[0].properties) {
              if (hoveredStateId.current !== null) {
                map.setFeatureState(
                  { source: 'dc-census-tracts', id: hoveredStateId.current },
                  { hover: false }
                );
              }
              
              const tractId = e.features[0].properties.tract_id;
              hoveredStateId.current = tractId;
              
              map.setFeatureState(
                { source: 'dc-census-tracts', id: tractId },
                { hover: true }
              );

              // Update hover data in parent component
              if (onHoverData) {
                const hoverData: Record<string, string> = {};
                selectedIndicators.forEach(indicator => {
                  hoverData[indicator] = e.features[0].properties[indicator];
                });
                onHoverData(hoverData);
              }
            }
          });

          map.on('mouseleave', 'dc-census-tracts-fill', () => {
            if (hoveredStateId.current !== null) {
              map.setFeatureState(
                { source: 'dc-census-tracts', id: hoveredStateId.current },
                { hover: false }
              );
            }
            hoveredStateId.current = null;
            if (onHoverData) {
              onHoverData({});
            }
          });

          // Initial data fetch
          fetchAndUpdateData();
        });

        mapInstance.current = map;
      } catch (error) {
        console.error('Error initializing map:', error);
        toast.error('Failed to initialize map');
      }
    }

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [mapboxToken]);

  // Fetch new data when indicators change
  useEffect(() => {
    if (mapboxToken && selectedIndicators.length > 0) {
      fetchAndUpdateData();
    }
  }, [selectedIndicators]);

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
      {loading && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-background/50">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      )}
      <div ref={mapContainer} className="absolute inset-0 rounded-lg shadow-lg" />
    </div>
  );
};

export default Map;