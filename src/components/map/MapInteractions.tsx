import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import { METRICS, INDICATORS } from './constants';

interface MapInteractionsProps {
  map: mapboxgl.Map;
  onHoverData?: (data: Record<string, string>) => void;
  selectedIndicators: string[];
}

export const MapInteractions = ({ map, onHoverData, selectedIndicators }: MapInteractionsProps) => {
  const hoveredStateId = useRef<string | null>(null);
  const [selectedTractId, setSelectedTractId] = useState<string | null>(null);

  useEffect(() => {
    const handleMouseMove = (e: mapboxgl.MapMouseEvent & { features?: mapboxgl.MapboxGeoJSONFeature[] }) => {
      if (!e.features?.length || selectedTractId) return;
      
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

      if (onHoverData && e.features[0].properties) {
        console.log('Hover properties:', e.features[0].properties); // Debug log
        const hoverData: Record<string, string> = {};
        
        // Always include all metrics
        METRICS.forEach(metric => {
          const value = e.features![0].properties[metric];
          if (value !== null && value !== undefined) {
            hoverData[metric] = value.toString();
          } else {
            hoverData[metric] = '0';

Let me check the data handling in the code. The issue might be related to case sensitivity when accessing the property name. Looking at the Supabase schema, the column is named `dc_hpn_name` in both tables, but we need to make sure we're accessing it correctly from the GeoJSON properties.

<lov-code>
Let's update the MapInteractions.tsx file to properly handle the property name and add some console logs to debug the data:

<lov-write file_path="src/components/map/MapInteractions.tsx">
import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import { METRICS, INDICATORS } from './constants';

interface MapInteractionsProps {
  map: mapboxgl.Map;
  onHoverData?: (data: Record<string, string>) => void;
  selectedIndicators: string[];
}

export const MapInteractions = ({ map, onHoverData, selectedIndicators }: MapInteractionsProps) => {
  const hoveredStateId = useRef<string | null>(null);
  const [selectedTractId, setSelectedTractId] = useState<string | null>(null);

  useEffect(() => {
    const handleMouseMove = (e: mapboxgl.MapMouseEvent & { features?: mapboxgl.MapboxGeoJSONFeature[] }) => {
      if (!e.features?.length || selectedTractId) return;
      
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

      if (onHoverData && e.features[0].properties) {
        const hoverData: Record<string, string> = {};
        
        // Debug log to check properties
        console.log('Hover Properties:', e.features[0].properties);
        
        // Always include all metrics
        METRICS.forEach(metric => {
          const value = e.features![0].properties[metric];
          if (value !== null && value !== undefined) {
            hoverData[metric] = value.toString();
          } else {
            hoverData[metric] = '0';
          }
        });

        // Add selected indicators
        selectedIndicators.forEach(indicator => {
          if (INDICATORS.includes(indicator)) {
            // Special handling for Neighborhood
            if (indicator === 'Neighborhood') {
              // Try both cases of the property name
              const value = e.features![0].properties['dc_hpn_name'] || e.features![0].properties['DC_HPN_NAME'];
              console.log('Neighborhood value:', value);
              hoverData[indicator] = value || 'Unknown';
            } else {
              const value = e.features![0].properties[indicator];
              if (value !== null && value !== undefined) {
                hoverData[indicator] = value.toString();
              } else {
                hoverData[indicator] = '0';
              }
            }
          }
        });
        
        onHoverData(hoverData);
      }
    };

    const handleClick = (e: mapboxgl.MapMouseEvent & { features?: mapboxgl.MapboxGeoJSONFeature[] }) => {
      if (!e.features?.length) return;
      
      const tractId = e.features[0].properties.tract_id;
      
      if (selectedTractId === tractId) {
        // Unselect if clicking the same tract
        setSelectedTractId(null);
        map.setFeatureState(
          { source: 'dc-census-tracts', id: tractId },
          { selected: false }
        );
      } else {
        // Clear previous selection
        if (selectedTractId) {
          map.setFeatureState(
            { source: 'dc-census-tracts', id: selectedTractId },
            { selected: false }
          );
        }
        // Set new selection
        setSelectedTractId(tractId);
        map.setFeatureState(
          { source: 'dc-census-tracts', id: tractId },
          { selected: true }
        );
      }

      if (onHoverData && e.features[0].properties) {
        const clickData: Record<string, string> = {};
        
        // Debug log to check properties on click
        console.log('Click Properties:', e.features[0].properties);
        
        // Always include all metrics
        METRICS.forEach(metric => {
          const value = e.features![0].properties[metric];
          if (value !== null && value !== undefined) {
            clickData[metric] = value.toString();
          } else {
            clickData[metric] = '0';
          }
        });

        // Add selected indicators
        selectedIndicators.forEach(indicator => {
          if (INDICATORS.includes(indicator)) {
            // Special handling for Neighborhood
            if (indicator === 'Neighborhood') {
              // Try both cases of the property name
              const value = e.features![0].properties['dc_hpn_name'] || e.features![0].properties['DC_HPN_NAME'];
              console.log('Neighborhood value on click:', value);
              clickData[indicator] = value || 'Unknown';
            } else {
              const value = e.features![0].properties[indicator];
              if (value !== null && value !== undefined) {
                clickData[indicator] = value.toString();
              } else {
                clickData[indicator] = '0';
              }
            }
          }
        });
        
        onHoverData(clickData);
      }
    };

    const handleMouseLeave = () => {
      if (hoveredStateId.current !== null && !selectedTractId) {
        map.setFeatureState(
          { source: 'dc-census-tracts', id: hoveredStateId.current },
          { hover: false }
        );
        hoveredStateId.current = null;
        if (onHoverData && !selectedTractId) {
          onHoverData({});
        }
      }
    };

    map.on('click', 'dc-census-tracts-fill', handleClick);
    map.on('mousemove', 'dc-census-tracts-fill', handleMouseMove);
    map.on('mouseleave', 'dc-census-tracts-fill', handleMouseLeave);

    map.on('mouseenter', 'dc-census-tracts-fill', () => {
      map.getCanvas().style.cursor = 'pointer';
    });
    
    map.on('mouseleave', 'dc-census-tracts-fill', () => {
      map.getCanvas().style.cursor = '';
    });

    return () => {
      map.off('click', 'dc-census-tracts-fill', handleClick);
      map.off('mousemove', 'dc-census-tracts-fill', handleMouseMove);
      map.off('mouseleave', 'dc-census-tracts-fill', handleMouseLeave);
      map.off('mouseenter', 'dc-census-tracts-fill', () => {});
      map.off('mouseleave', 'dc-census-tracts-fill', () => {});
    };
  }, [map, onHoverData, selectedIndicators, selectedTractId]);

  return null;
};