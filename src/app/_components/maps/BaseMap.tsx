'use client';

import { GoogleMap } from '@react-google-maps/api';
import React from 'react';
import { useGoogleMaps } from '@/app/_hooks/useGoogleMaps';

type LatLngLiteral = { lat: number; lng: number };

interface Props {
  children?: React.ReactNode;
  onClick?: (e: google.maps.MapMouseEvent) => void;
  current?: LatLngLiteral | null;
  height?: string;
}

export default function BaseMap({ children, current, onClick, height = '70vh' }: Props) {
  const { isLoaded, loadError } = useGoogleMaps(); // loads libraries: ['places']
  const mapRef = React.useRef<google.maps.Map | null>(null);

  const DEFAULT_CENTER = React.useMemo<LatLngLiteral>(() => ({ lat: 24.8607, lng: 67.0011 }), []);
  const containerStyle = React.useMemo(() => ({ width: '100%', height }), [height]);
  const mapOptions = React.useMemo<google.maps.MapOptions>(
    () => ({
      streetViewControl: false,
      mapTypeControl: false,
      fullscreenControl: false, // keep it minimal
    }),
    []
  );

  const [center, setCenter] = React.useState<LatLngLiteral>(current || DEFAULT_CENTER);
  const [zoom, setZoom] = React.useState<number>(10);

  React.useEffect(() => {
    if (current?.lat && current?.lng) {

      setCenter({lat: Number(current.lat), lng: Number(current.lng)});
    }
  }, [current]);

  const handleMapLoad = React.useCallback((m: google.maps.Map) => {
    mapRef.current = m;
  }, []);

  // ✅ Update zoom when user interacts with map
  const handleZoomChanged = React.useCallback(() => {
    if (mapRef.current) {
      setZoom(mapRef.current.getZoom() || 10);
    }
  }, []);

  // ✅ Add manual zoom controls
  const handleZoomIn = () => setZoom((z) => Math.min(z + 1, 20));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 1, 2));

  if (loadError) return <div>Map failed to load</div>;
  if (!isLoaded) return <div>Loading map…</div>;

  return (
    <div style={{ position: 'relative' }}>
      {/* Custom Zoom Buttons */}
      <div
        style={{
          position: 'absolute',
          top: 10,
          right: 10,
          zIndex: 5,
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
        }}
      >
        <button
          type="button"
          onClick={handleZoomIn}
          style={{
            background: 'white',
            border: '1px solid #ccc',
            borderRadius: '6px',
            padding: '6px',
            cursor: 'pointer',
          }}
        >
          ➕
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          style={{
            background: 'white',
            border: '1px solid #ccc',
            borderRadius: '6px',
            padding: '6px',
            cursor: 'pointer',
          }}
        >
          ➖
        </button>
      </div>

      <GoogleMap
        mapContainerStyle={containerStyle}
        center={center}
        zoom={zoom}
        onLoad={handleMapLoad}
        onClick={onClick}
        options={mapOptions}
        onZoomChanged={handleZoomChanged}
      >
        {children}
      </GoogleMap>
    </div>
  );
}
