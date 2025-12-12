'use client';

import { DirectionsRenderer } from '@react-google-maps/api';
import React from 'react';

interface Props {
  origin: google.maps.LatLngLiteral | null;
  destination: google.maps.LatLngLiteral | null;
  onSummary?: (distanceMiles: number, duration: string) => void;
}

export default function DirectionsModule({ origin, destination, onSummary }: Props) {
  const [directions, setDirections] = React.useState<google.maps.DirectionsResult | null>(null);

  React.useEffect(() => {
    if (!origin || !destination) return;
    const service = new google.maps.DirectionsService();
    service.route(
      { origin, destination, travelMode: google.maps.TravelMode.DRIVING },
      (res, status) => {
        if (status === 'OK' && res) {
          setDirections(res);
          const meters = res.routes[0].legs.reduce((s, l) => s + (l.distance?.value ?? 0), 0);
          const miles = meters / 1609.344;
          const secs = res.routes[0].legs.reduce((s, l) => s + (l.duration?.value ?? 0), 0);
          const mins = Math.round(secs / 60);
          onSummary?.(Number(miles.toFixed(2)), `${mins} min`);
        }
      }
    );
  }, [origin, destination]);

  return directions ? <DirectionsRenderer directions={directions} /> : null;
}