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
      console.log('Mouse move event:', e.features);
      
      if (e.features?.length && e.features[0].properties) {
        console.log('Feature properties:', e.features[0].properties);
        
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
          console.log('Hover data:', hoverData);
          onHoverData(hoverData);
        }
      }
    };

    const handleClick = (e: mapboxgl.MapMouseEvent & { features?: mapboxgl.MapboxGeoJSONFeature[] }) => {
      if (e.features?.length) {
        console.log('Clicked feature:', e.features[0]);
        // You can add more click interactions here
        const coordinates = e.lngLat;
        console.log('Click coordinates:', coordinates);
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

    // Add click event listener
    map.on('click', 'dc-census-tracts-fill', handleClick);
    map.on('mousemove', 'dc-census-tracts-fill', handleMouseMove);
    map.on('mouseleave', 'dc-census-tracts-fill', handleMouseLeave);

    // Change cursor to pointer when hovering over census tracts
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
      map.off('mouseenter', 'dc-census-tracts-fill');
      map.off('mouseleave', 'dc-census-tracts-fill');
    };
  }, [map, onHoverData, selectedIndicators]);

  return null;
};