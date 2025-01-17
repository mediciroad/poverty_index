import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';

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

      if (onHoverData) {
        const hoverData: Record<string, string> = {};
        selectedIndicators.forEach(indicator => {
          // Handle both metrics and indicators by converting to lowercase and replacing spaces
          const propertyName = indicator.toLowerCase().replace(/ /g, '_');
          let value = e.features![0].properties[propertyName];
          
          // Special handling for household_income and other numeric fields
          if (typeof value === 'number') {
            value = value.toString();
          }
          
          hoverData[indicator] = value != null ? value.toString() : 'N/A';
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

      if (onHoverData) {
        const data: Record<string, string> = {};
        selectedIndicators.forEach(indicator => {
          // Handle both metrics and indicators by converting to lowercase and replacing spaces
          const propertyName = indicator.toLowerCase().replace(/ /g, '_');
          let value = e.features![0].properties[propertyName];
          
          // Special handling for household_income and other numeric fields
          if (typeof value === 'number') {
            value = value.toString();
          }
          
          data[indicator] = value != null ? value.toString() : 'N/A';
        });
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