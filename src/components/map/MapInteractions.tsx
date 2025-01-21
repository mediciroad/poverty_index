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
  const popupRef = useRef<mapboxgl.Popup | null>(null);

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

      // Create or update popup with improved styling
      if (e.features[0].properties) {
        const neighborhood = e.features[0].properties['dc_hpn_name'] || e.features[0].properties['DC_HPN_NAME'] || 'Unknown';
        
        if (!popupRef.current) {
          popupRef.current = new mapboxgl.Popup({
            closeButton: false,
            className: 'bg-background/80 backdrop-blur-sm px-2 py-1 rounded shadow-lg text-foreground'
          });
        }
        
        popupRef.current
          .setLngLat(e.lngLat)
          .setHTML(`<div class="text-sm font-medium text-foreground">${neighborhood}</div>`)
          .addTo(map);
      }

      if (onHoverData && e.features[0].properties) {
        console.log('Raw feature properties:', e.features[0].properties); // Debug log for all properties
        const hoverData: Record<string, string> = {};
        
        // Always include all metrics
        METRICS.forEach(metric => {
          const value = e.features![0].properties[metric];
          if (value !== null && value !== undefined) {
            hoverData[metric] = value.toString();
          } else {
            hoverData[metric] = '0';
          }
        });

        // Add selected indicators and ensure Neighborhood is included
        selectedIndicators.forEach(indicator => {
          if (INDICATORS.includes(indicator)) {
            if (indicator === 'Neighborhood') {
              const neighborhood = e.features![0].properties['dc_hpn_name'] || e.features![0].properties['DC_HPN_NAME'] || 'Unknown';
              console.log('Neighborhood value:', neighborhood);
              hoverData[indicator] = neighborhood;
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

        // Always include Neighborhood even if not in selectedIndicators
        if (!selectedIndicators.includes('Neighborhood')) {
          const neighborhood = e.features![0].properties['dc_hpn_name'] || e.features![0].properties['DC_HPN_NAME'] || 'Unknown';
          hoverData['Neighborhood'] = neighborhood;
        }
        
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
              const lowerValue = e.features![0].properties['dc_hpn_name'];
              const upperValue = e.features![0].properties['DC_HPN_NAME'];
              console.log('Neighborhood click debug:', {
                lowerCase: lowerValue,
                upperCase: upperValue,
                allProps: e.features![0].properties
              });
              clickData[indicator] = lowerValue || upperValue || 'Unknown';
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
      
      // Remove popup
      if (popupRef.current) {
        popupRef.current.remove();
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
      
      if (popupRef.current) {
        popupRef.current.remove();
        popupRef.current = null;
      }
    };
  }, [map, onHoverData, selectedIndicators, selectedTractId]);

  return null;
};
