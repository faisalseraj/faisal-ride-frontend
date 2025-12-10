'use client';

import { OverlayView } from '@react-google-maps/api';
import React from 'react';

interface CustomMarkerProps {
  position: google.maps.LatLngLiteral;
  children?: React.ReactNode; // you can pass any React content
  zIndex?: number;
}

export default function CustomMarker({ position, children, zIndex = 100 }: CustomMarkerProps) {
  return (
    <OverlayView
      position={position}
      mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
      getPixelPositionOffset={(width, height) => ({
        x: -(width / 2),
        y: -(height),
      })}
    >
      <div
        style={{
          zIndex,
          position: 'absolute',
          transform: 'translate(-50%, -100%)',
        }}
      >
        {children ?? (
          <div
            style={{
              background: '#1E40AF',
              color: 'white',
              padding: '4px 8px',
              borderRadius: '6px',
              fontSize: '12px',
              whiteSpace: 'nowrap',
              boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
            }}
          >
            📍 Custom Marker
          </div>
        )}
      </div>
    </OverlayView>
  );
}
