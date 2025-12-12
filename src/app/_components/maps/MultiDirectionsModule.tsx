'use client';

import { DirectionsRenderer } from '@react-google-maps/api';
import React from 'react';

interface Props {
  towOperatorLocation: google.maps.LatLngLiteral | null;
  pickup?: google.maps.LatLngLiteral | null;
  destination?: google.maps.LatLngLiteral | null;
  isVehiclePickedUp?: boolean;
  onSummary?: (segments: { leg: string; miles: number; duration: string }[]) => void;
}

export default function MultiDirectionsModule({ towOperatorLocation, pickup, destination, isVehiclePickedUp = false, onSummary }: Props) {
  const [directions, setDirections] = React.useState<google.maps.DirectionsResult | null>(null);

  React.useEffect(() => {
    const service = new google.maps.DirectionsService();

    // If vehicle is picked up, show directions from live location to destination only
    if (isVehiclePickedUp && towOperatorLocation && destination) {
      service.route(
        {
          origin: towOperatorLocation,
          destination,
          travelMode: google.maps.TravelMode.DRIVING,
        },
        (res, status) => handleResponse(res, status, onSummary, 'Live Location → Destination')
      );
      return;
    }

    // build route dynamically depending on available points (before pickup)
    if (towOperatorLocation && pickup && destination) {
      service.route(
        {
          origin: towOperatorLocation,
          destination,
          waypoints: [{ location: pickup, stopover: true }],
          travelMode: google.maps.TravelMode.DRIVING,
        },
        (res, status) => handleResponse(res, status, onSummary)
      );
    } else if (towOperatorLocation && pickup && !destination) {
      service.route(
        {
          origin: towOperatorLocation,
          destination: pickup,
          travelMode: google.maps.TravelMode.DRIVING,
        },
        (res, status) => handleResponse(res, status, onSummary, 'Current → Pickup')
      );
    } else if (pickup && destination && !towOperatorLocation) {
      service.route(
        {
          origin: pickup,
          destination,
          travelMode: google.maps.TravelMode.DRIVING,
        },
        (res, status) => handleResponse(res, status, onSummary, 'Pickup → Destination')
      );
    }
  }, [towOperatorLocation, pickup, destination, isVehiclePickedUp]);

  const handleResponse = (
    res: google.maps.DirectionsResult | null,
    status: google.maps.DirectionsStatus,
    onSummary?: Props['onSummary'],
    singleLegLabel?: string
  ) => {

    if (status === 'OK' && res) {
      setDirections(res);

      const legs = res.routes[0].legs;
      const segments = legs.map((leg, idx) => ({
        leg: singleLegLabel ?? (idx === 0 ? 'Current → Pickup' : 'Pickup → Destination'),
        miles: (leg.distance?.value ?? 0) / 1609.344,
        duration: leg.duration?.text ?? '',
      }));
      onSummary?.(segments);
    }
  };

  return directions ? (
    <DirectionsRenderer directions={directions} options={{ suppressMarkers: true }} />
  ) : null;
}
