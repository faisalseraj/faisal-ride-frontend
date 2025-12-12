'use client';

import { AddressText, JourneyCard } from './JourneyCard';

import { Box } from '@chakra-ui/react';
import React from 'react';

interface Props {
  towOperatorLocation: google.maps.LatLngLiteral | null;
  pickup: google.maps.LatLngLiteral | null;
  destination: google.maps.LatLngLiteral | null;
  onlyPickup?: boolean;
  onlyDestination?: boolean;
  onAddressResolved?: (type: 'pickup' | 'destination' | 'towOperatorLocation', data: any) => void;
}

export const resolveAddress = (
  loc: google.maps.LatLngLiteral | null,
  type: 'pickup' | 'destination' | 'towOperatorLocation',
  onAddressResolved?: (type: 'pickup' | 'destination' | 'towOperatorLocation', data: any) => void
) => {
  if (!loc) return;
  const geocoder = new google.maps.Geocoder();

  geocoder.geocode({ location: loc }, (results, status) => {
    if (status === 'OK' && results?.[0]) {
      const address = results[0].formatted_address;

      const comp = results[0].address_components ?? [];
      onAddressResolved?.(type, {
        address,
        city: comp.find((c) => c.types.includes('locality'))?.long_name ?? '',
        state: comp.find((c) => c.types.includes('administrative_area_level_1'))?.short_name ?? '',
        zip: comp.find((c) => c.types.includes('postal_code'))?.long_name ?? '',
        county: comp.find((c) => c.types.includes('administrative_area_level_2'))?.long_name ?? '',
        lat: loc.lat,
        lng: loc.lng,
      });
    }
  });
};
export const ClickLocationModule = React.memo(function ClickLocationModule({
  towOperatorLocation,
  pickup,
  destination,
  onAddressResolved,
  onlyPickup,
  onlyDestination,
}: Props) {
  const [addresses, setAddresses] = React.useState<{ [key: string]: string }>({});

  React.useEffect(() => {
    if (typeof window === 'undefined' || !google?.maps?.Geocoder) return;

    const newAddresses: { [key: string]: string } = {};
    const tasks: Promise<void>[] = [];

    const runResolve = (point: google.maps.LatLngLiteral, type: 'pickup' | 'destination' | 'towOperatorLocation') => {
      return new Promise<void>((resolve) => {
        resolveAddress(point, type, (t, data) => {
          newAddresses[t] = data.address;
          onAddressResolved?.(t, data);
          resolve();
        });
      });
    };

    if (pickup && !onlyDestination) tasks.push(runResolve(pickup, 'pickup'));
    if (towOperatorLocation && !onlyPickup && !onlyDestination) tasks.push(runResolve(towOperatorLocation, 'towOperatorLocation'));
    if (destination && (!onlyPickup || onlyDestination)) tasks.push(runResolve(destination, 'destination'));

    Promise.all(tasks).then(() => {
      setAddresses((prev) => ({ ...prev, ...newAddresses }));
    });
  }, [towOperatorLocation, pickup, destination, onAddressResolved, onlyPickup, onlyDestination]);

  return (
    <Box w="full" p={{ base: 2, md: 4 }}>
      {onlyPickup ? (
        <Box my={4} w="full">
          <AddressText label="Pickup" value={addresses?.pickup} />
        </Box>
      ) : onlyDestination ? (
        <Box my={4} w="full">
          <AddressText label="Destination" value={addresses?.destination} />
        </Box>
      ) : (
        <JourneyCard
          towOperatorLocation={addresses?.towOperatorLocation ?? null}
          pickup={addresses?.pickup ?? null}
          destination={addresses?.destination ?? null}
        />
      )}
    </Box>
  );
});
