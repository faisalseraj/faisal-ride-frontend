'use client';

import BaseMap from './BaseMap';
import { Box } from '@chakra-ui/react';
import { ClickLocationModule } from './ClickLocationModule';
import { MarkerF } from '@react-google-maps/api';
import MultiDirectionsModule from './MultiDirectionsModule';
import React from 'react';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useFormContext } from 'react-hook-form';

export const JustDisplayLocationsOnMap = React.memo(function ClickableMap({}: any) {
  const { setValue, watch } = useFormContext();

  const [towOperatorLocation, setTowOperatorLocation] = React.useState<google.maps.LatLngLiteral | null>(null);

  // Theme-aware colors
  const mapContainerBg = useColorModeValue('gray.50', 'gray.800');
  const mapBorderColor = useColorModeValue('gray.200', 'gray.600');

  const pickup = React.useMemo<google.maps.LatLngLiteral | null>(() => {
    return {
      lat: Number(watch('location')?.lat),
      lng: Number(watch('location')?.lng),
    };
  }, [watch('location')]);

  const destination = React.useMemo<google.maps.LatLngLiteral | null>(() => {
    return {
      lat: Number(watch('destination')?.lat),
      lng: Number(watch('destination')?.lng),
    };
  }, [watch('destination')]);

  React.useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const loc = { lat: Number(pos.coords.latitude), lng: Number(pos.coords.longitude) };

        setTowOperatorLocation(loc);
      });
    }
  }, []);
  // Detect current location once

  // ✅ Address resolved handler
  const handleAddressResolved = React.useCallback(
    (type: 'pickup' | 'destination' | 'towOperatorLocation', data: any) => {

      const modified = { ...data, lat: String(data.lat), lng: String(data.lng) };

      if (type === 'pickup') setValue('location', modified, { shouldDirty: true, shouldTouch: true });
      if (type === 'destination') setValue('destination', modified, { shouldDirty: true, shouldTouch: true });
      if (type === 'towOperatorLocation')
        setValue('towOperatorLocation', modified, { shouldDirty: true, shouldTouch: true });
    },
    [setValue]
  );

  // ✅ Directions summary handler
  const handleSummary = React.useCallback(
    (segments: any[]) => {
      segments.forEach((seg) => {
        if (seg.leg === 'Current → Pickup') {
          setValue('charges.unloadedEnrouteMileage.quantity', seg.miles.toFixed(3), {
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

  // ✅ Memoize markers for cleaner rendering
  const markers = React.useMemo(
    () => (
      <>
        {towOperatorLocation && <MarkerF position={towOperatorLocation} label="C" />}
        {pickup && <MarkerF position={pickup} label="P" />}
        {destination && <MarkerF position={destination} label="D" />}
      </>
    ),
    [towOperatorLocation, pickup, destination]
  );

  return (
    <Box 
      w="full" 
      h={{ base: "300px", sm: "400px", md: "500px" }}
      bg={mapContainerBg}
      rounded="lg"
      border="1px solid"
      borderColor={mapBorderColor}
      overflow="hidden"
      position="relative"
    >
      <BaseMap onClick={() => {}} current={towOperatorLocation}>
        {markers}
        <MultiDirectionsModule
          towOperatorLocation={towOperatorLocation}
          pickup={pickup}
          destination={destination}
          onSummary={handleSummary}
        />
      </BaseMap>

      <ClickLocationModule
        towOperatorLocation={towOperatorLocation}
        onlyPickup={false}
        pickup={pickup}
        destination={destination}
        onAddressResolved={() => {}}
      />
    </Box>
  );
});
