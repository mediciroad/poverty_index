import { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';

interface MapInteractionsProps {
  map: mapboxgl.Map;
  onHoverData?: (data: Record<string, string>) => void;
  selectedIndicators: string[];
}

export const MapInteractions = ({ map, onHoverData, selectedIndicators }: MapInteractionsProps) => {
  const hoveredStateId = useRef<string | null>(null);

  useEffect(() => {
    const handleMouseMove = (e: mapboxgl.MapMouseEvent & { features?: mapboxgl.MapboxGeoJSONFeature[] }) => {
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

        if (onHoverData) {
          const hoverData: Record<string, string> = {};
          selectedIndicators.forEach(indicator => {
            hoverData[indicator] = e.features![0].properties![indicator];
          });
          onHoverData(hoverData);
        }
      }
    };

    const handleMouseLeave = () => {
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
    };

    map.on('mousemove', 'dc-census-tracts-fill', handleMouseMove);
    map.on('mouseleave', 'dc-census-tracts-fill', handleMouseLeave);

    return () => {
      map.off('mousemove', 'dc-census-tracts-fill', handleMouseMove);
      map.off('mouseleave', 'dc-census-tracts-fill', handleMouseLeave);
    };
  }, [map, onHoverData, selectedIndicators]);

  return null;
};