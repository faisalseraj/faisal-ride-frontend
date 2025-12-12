'use client';

import { Box, Spinner, Text, VStack, useBreakpointValue } from '@chakra-ui/react';
import { GoogleMap, InfoWindow, Marker, MarkerF, useJsApiLoader } from '@react-google-maps/api';
import { useCallback, useMemo, useState } from 'react';

import ButtonComponent from '@/components/Buttons/Button';
import { MapPin } from 'lucide-react';
import MultiDirectionsModule from '../maps/MultiDirectionsModule';
import { VSF } from '@/app/_services/vsf.service';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useFormContext } from 'react-hook-form';
import { useGoogleMaps } from '@/app/_hooks/useGoogleMaps';

interface MapMarker {
  vsf: VSF;
  position: { lat: number; lng: number };
}

interface VSFGoogleMapComponentProps {
  markers: MapMarker[];
  selectedVsf?: VSF | null;
  onMarkerClick?: (marker: MapMarker) => void;
  onVsfSelect?: (vsf: VSF) => void;
  showSelection?: boolean;
  height?: string;
  mapCenter?: { lat: number; lng: number };
  zoom?: number;
  towOperatorLocation?: google.maps.LatLngLiteral | null;
  pickup?: google.maps.LatLngLiteral | null;
}

const libraries: 'places'[] = ['places'];

export function VSFGoogleMapComponent({
  markers,
  selectedVsf,
  onMarkerClick,
  onVsfSelect,
  showSelection = true,
  height = '70vh',
  mapCenter = { lat: 30.2672, lng: -97.7431 },
  zoom = 10,
  towOperatorLocation,
  pickup,
}: VSFGoogleMapComponentProps) {
  const [activeMarker, setActiveMarker] = useState<MapMarker | null>(null);
  const { setValue } = useFormContext();
  // Responsive design
  const isMobile = useBreakpointValue({ base: true, md: false });
  const mapHeight = useBreakpointValue({ base: '50vh', md: height });

  const isDarkMode = useColorModeValue(false, true);

  // Google Maps loader

  // Map options
  const mapOptions = useMemo(
    () => ({
      disableDefaultUI: false,
      clickableIcons: false,
      zoomControl: true,
      streetViewControl: false,
      mapTypeControl: true,
      fullscreenControl: true,
    }),
    []
  );

  const containerStyle = useMemo(
    () => ({
      width: '100%',
      height: mapHeight,
    }),
    [mapHeight]
  );

  // Handle marker click
  const handleMarkerClick = useCallback(
    (marker: MapMarker) => {
      if (!marker?.vsf?._id) return;
      setActiveMarker(marker);
      if (onMarkerClick) {
        onMarkerClick(marker);
      }
    },
    [onMarkerClick]
  );

  // Handle info window close
  const handleInfoWindowClose = useCallback(() => {
    setActiveMarker(null);
  }, []);

  // Handle VSF selection from info window
  const handleVsfSelect = useCallback(
    (vsf: VSF) => {
      if (!vsf?._id) return;
      if (onVsfSelect) {
        setActiveMarker(null);
        onVsfSelect(vsf);
      }
    },
    [onVsfSelect]
  );

  const handleSummary = useCallback(
    (segments: any[]) => {
      segments.forEach((seg) => {
        if (seg.leg === 'Current → Pickup') {
          setValue('charges.unloadedEnrouteMileage.quantity', seg.miles.toFixed(3) as any, {
            shouldDirty: true,
            shouldTouch: true,
          });
        } else if (seg.leg === 'Pickup → Destination') {
          setValue('destination.distance', seg.miles.toFixed(3), { shouldDirty: true, shouldTouch: true });
          setValue('charges.loadedHookedMileage.quantity', seg.miles.toFixed(3), {
            shouldDirty: true,
            shouldTouch: true,
          });
        }
      });
    },
    [setValue]
  );
  return (
    <Box h={isMobile ? mapHeight : '100%'} minH="300px">
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={mapCenter}
        zoom={markers.length === 1 ? 15 : zoom}
        options={mapOptions}
      >
        {towOperatorLocation && towOperatorLocation?.lat && towOperatorLocation?.lng && (
          <MarkerF position={towOperatorLocation as any} label="T" />
        )}
        {pickup && pickup?.lat && pickup?.lng && <MarkerF position={pickup as any} label="P" />}
        {markers
          // ?.filter((marker: any) => marker?.vsf?._id !== undefined)
          .map((marker: any, index: number) => (
            <Marker
              key={marker.vsf._id || index}
              position={marker.position}
              onClick={() => handleMarkerClick(marker)}
              icon={{
                url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
                <svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="20" cy="20" r="18" fill="${
                    marker.vsf._id === selectedVsf?._id ? '#3B82F6' : '#EF4444'
                  }" stroke="white" stroke-width="2"/>
                  <text x="20" y="25" text-anchor="middle" fill="white" font-size="12" font-weight="bold">${index + 1}</text>
                </svg>
              `)}`,
                scaledSize: new window.google.maps.Size(40, 40),
                anchor: new window.google.maps.Point(20, 20),
              }}
            />
          ))}

        {activeMarker && (
          <InfoWindow
            position={activeMarker.position}
            onCloseClick={handleInfoWindowClose}
            options={{
              pixelOffset: new window.google.maps.Size(0, -40),
              disableAutoPan: false,
            }}
          >
            <div
              style={{
                backgroundColor: isDarkMode ? '#1a202c' : '#ffffff',
                color: isDarkMode ? '#e2e8f0' : '#2d3748',
                padding: '12px',
                borderRadius: '8px',
                border: `1px solid ${isDarkMode ? '#4a5568' : '#e2e8f0'}`,
                boxShadow: isDarkMode
                  ? '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.2)'
                  : '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                maxWidth: '300px',
                fontFamily: 'system-ui, -apple-system, sans-serif',
              }}
            >
              <div style={{ marginBottom: '8px' }}>
                <div
                  style={{
                    fontWeight: '600',
                    fontSize: '14px',
                    color: isDarkMode ? '#e2e8f0' : '#2d3748',
                    marginBottom: '4px',
                  }}
                >
                  {activeMarker.vsf.companyName || activeMarker.vsf.name}
                </div>
                <div
                  style={{
                    fontSize: '12px',
                    color: isDarkMode ? '#a0aec0' : '#718096',
                    marginBottom: '2px',
                  }}
                >
                  MCR: {activeMarker.vsf.mcrNumber}
                </div>
                <div
                  style={{
                    fontSize: '12px',
                    color: isDarkMode ? '#a0aec0' : '#718096',
                    marginBottom: '2px',
                  }}
                >
                  {activeMarker.vsf.physicalAddress}
                </div>
                <div
                  style={{
                    fontSize: '12px',
                    color: isDarkMode ? '#a0aec0' : '#718096',
                    marginBottom: '8px',
                  }}
                >
                  {activeMarker.vsf.city}, {activeMarker.vsf.state} {activeMarker.vsf.zipcode}
                </div>
                {showSelection && (
                  <button
                    onClick={() => handleVsfSelect(activeMarker.vsf)}
                    style={{
                      backgroundColor: '#3182ce',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      padding: '4px 8px',
                      fontSize: '12px',
                      cursor: 'pointer',
                      fontWeight: '500',
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.backgroundColor = '#2c5aa0';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.backgroundColor = '#3182ce';
                    }}
                  >
                    {selectedVsf?._id === activeMarker.vsf._id ? 'Selected' : 'Select VSF'}
                  </button>
                )}
              </div>
            </div>
          </InfoWindow>
        )}

{
  towOperatorLocation && towOperatorLocation?.lat && towOperatorLocation?.lng && pickup && pickup?.lat && pickup?.lng && selectedVsf?.lat && selectedVsf?.lng && (
    <MultiDirectionsModule
      towOperatorLocation={towOperatorLocation}
      pickup={pickup}
      destination={ { lat: selectedVsf?.lat, lng: selectedVsf?.lng } }
      onSummary={handleSummary}
    />
  )
}
        
      </GoogleMap>
    </Box>
  );
}
