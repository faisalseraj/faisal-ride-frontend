'use client';

import { Card } from '@chakra-ui/react';
import React from 'react';

interface Props {
  latLng: google.maps.LatLngLiteral | null;
}

export default function SingleClickLocationModule({ latLng }: Props) {
  const [address, setAddress] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!latLng) return;

    if (typeof window !== 'undefined' && (window as any).google) {
      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ location: latLng }, (results, status) => {
        if (status === 'OK' && results?.[0]) {
          setAddress(results[0].formatted_address);
        }
      });
    }
  }, [latLng]);

  if (!latLng) return null;

  return (
    <div style={{ marginTop: 8, padding: 8, background: '#f8f8f8', borderRadius: 6 }}>
      <strong>Clicked:</strong> {latLng.lat}, {latLng.lng}
      <br />
      <strong>Address:</strong> {address ?? 'Loading…'}
    </div>
  );
}
