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
        console.log('Raw feature properties:', e.features[0].properties);
        console.log('Selected indicators:', selectedIndicators);
        
        const hoverData: Record<string, string> = {};
        selectedIndicators.forEach(indicator => {
          // Use the indicator name as-is without transformation
          console.log(`Looking for property: "${indicator}"`);
          const value = e.features![0].properties[indicator];
          console.log(`Found value for ${indicator}:`, value, typeof value);
          
          if (value !== null && value !== undefined) {
            hoverData[indicator] = value.toString();
          } else {
            hoverData[indicator] = 'N/A';
          }
        });
        
        console.log('Final hover data being sent:', hoverData);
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
        console.log('Raw feature properties on click:', e.features[0].properties);
        
        // Split selected indicators into metrics and indicators
        const selectedMetrics = selectedIndicators.filter(indicator => METRICS.includes(indicator));
        const selectedIndicatorsOnly = selectedIndicators.filter(indicator => INDICATORS.includes(indicator));
        
        console.log('METRICS ON CLICK - Selected metrics:', selectedMetrics);
        console.log('METRICS ON CLICK - Selected indicators:', selectedIndicatorsOnly);
        console.log('METRICS ON CLICK - All available properties:', Object.keys(e.features[0].properties));
        
        const data: Record<string, string> = {};
        selectedIndicators.forEach(indicator => {
          // Use the indicator name as-is without transformation
          console.log(`Looking for clicked property: "${indicator}"`);
          const value = e.features![0].properties[indicator];
          console.log(`Found click value for ${indicator}:`, value, typeof value);
          
          if (value !== null && value !== undefined) {
            data[indicator] = value.toString();
          } else {
            data[indicator] = 'N/A';
          }
        });
        
        console.log('METRICS ON CLICK - Final data being sent:', data);
        onHoverData(data);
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