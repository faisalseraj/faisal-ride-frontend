'use client';

import BaseMap from './BaseMap';
import ButtonComponent from '@/components/Buttons/Button';
import { ClickLocationModule } from './ClickLocationModule';
import DialogComponent from '@/components/Modal/DialogComponent';
import { HStack } from '@chakra-ui/react';
import { MarkerF } from '@react-google-maps/api';
import MultiDirectionsModule from './MultiDirectionsModule';
import React from 'react';
import { SearchBox } from './SearchBox';
import { useFormContext } from 'react-hook-form';

export const ClickableMap = React.memo(function ClickableMap({
  isOpen,
  onClose,
  onlyPickup,
  defaultTowOperatorLocation = null,
  defaultPickup = null,
  setTime,
}: any) {
  const { setValue, watch } = useFormContext();

  const [towOperatorLocation, setTowOperatorLocation] = React.useState<google.maps.LatLngLiteral | null>(
    defaultTowOperatorLocation
  );

  const [pickup, setPickup] = React.useState<google.maps.LatLngLiteral | null>(defaultPickup);
  const [destination, setDestination] = React.useState<google.maps.LatLngLiteral | null>(() => {
    // Initialize destination from form if it exists
    if (!onlyPickup) {
      const dest = watch('destination');
      if (dest?.lat && dest?.lng) {
        return { lat: Number(dest.lat), lng: Number(dest.lng) };
      }
    }
    return null;
  });

  // Detect current location once
  React.useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const loc = { lat: Number(pos.coords.latitude), lng: Number(pos.coords.longitude) };

        if (onlyPickup) {
          setPickup(loc);
        } else if (!towOperatorLocation) {
          setTowOperatorLocation(loc);
        }

        setTime(Date.now());
      });
    }
  }, [onlyPickup, setTime, towOperatorLocation]);

  React.useEffect(() => {
    if (
      defaultTowOperatorLocation?.lat &&
      defaultTowOperatorLocation?.lng &&
      defaultTowOperatorLocation?.lat !== towOperatorLocation?.lat &&
      defaultTowOperatorLocation?.lng !== towOperatorLocation?.lng
    ) {
      setTowOperatorLocation(defaultTowOperatorLocation);
    }
    if (
      defaultPickup?.lat &&
      defaultPickup?.lng &&
      defaultPickup?.lat !== pickup?.lat &&
      defaultPickup?.lng !== pickup?.lng
    ) {
      setPickup(defaultPickup);
    }
  }, [towOperatorLocation, defaultTowOperatorLocation, setTowOperatorLocation, defaultPickup, pickup, setPickup]);

  // ✅ Map click handler
  const handleClick = React.useCallback(
    (e: google.maps.MapMouseEvent) => {
      if (!e.latLng) return;
      const loc = e.latLng.toJSON();

      if (onlyPickup) {
        setPickup(loc);
      } else {
        setDestination(loc);
      }
    },
    [onlyPickup]
  );

  // ✅ Marker drag handler
  const handleDragEnd = React.useCallback(
    (type: 'towOperatorLocation' | 'pickup' | 'destination') => (e: google.maps.MapMouseEvent) => {
      if (!e.latLng) return;
      const loc = e.latLng.toJSON();

      if (type === 'towOperatorLocation') setTowOperatorLocation(loc);
      if (type === 'pickup') setPickup(loc);
      if (type === 'destination') setDestination(loc);
    },
    []
  );

  // ✅ Place changed handler
  const handlePlaceChanged = React.useCallback(
    (latLng: google.maps.LatLngLiteral, address: any) => {
      if (onlyPickup) {
        setPickup(latLng);
      } else {
        setDestination(latLng);
      }
    },
    [onlyPickup]
  );

  // ✅ Sync pickup with form `location`
  React.useEffect(() => {
    if (!onlyPickup) {
      const loc = watch('location');
      if (loc?.lat && loc?.lng) {
        const locLat = Number(loc.lat);
        const locLng = Number(loc.lng);
        if (!pickup || pickup.lat !== locLat || pickup.lng !== locLng) {
          setPickup({ lat: locLat, lng: locLng });
        }
      }
    }
  }, [watch('location'), onlyPickup, pickup]);

  // ✅ Sync destination with form when map opens or destination changes
  React.useEffect(() => {
    if (!onlyPickup && isOpen) {
      const dest = watch('destination');
      if (dest?.lat && dest?.lng) {
        const destLat = Number(dest.lat);
        const destLng = Number(dest.lng);
        // Only update if different to avoid unnecessary re-renders
        if (!destination || Math.abs(destination.lat - destLat) > 0.0001 || Math.abs(destination.lng - destLng) > 0.0001) {
          setDestination({ lat: destLat, lng: destLng });
        }
      } else if (!dest?.lat && !dest?.lng && destination) {
        // Clear destination if form has no destination
        setDestination(null);
      }
    }
  }, [isOpen, watch('destination'), onlyPickup, destination]);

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
        {towOperatorLocation && !onlyPickup && (
          <MarkerF position={towOperatorLocation} label="C" draggable onDragEnd={handleDragEnd('towOperatorLocation')} />
        )}
        {pickup && <MarkerF position={pickup} label="P" draggable onDragEnd={handleDragEnd('pickup')} />}
        {destination && !onlyPickup && (
          <MarkerF position={destination} label="D" draggable onDragEnd={handleDragEnd('destination')} />
        )}
      </>
    ),
    [towOperatorLocation, pickup, destination, onlyPickup, handleDragEnd]
  );

  return (
    <DialogComponent
      size="full"
      isOpen={isOpen}
      onOpenChange={() => onClose({ pickup, destination })}
      title="Select Destination"
    >
      <HStack justifyContent="flex-end">
        <ButtonComponent mb={4} bg="red.600" onClick={() => onClose({ pickup, destination })}>
          Confirm Location
        </ButtonComponent>
      </HStack>

      <BaseMap onClick={handleClick} current={onlyPickup ? pickup : towOperatorLocation}>
        <SearchBox onPlaceSelected={handlePlaceChanged} />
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
        onlyPickup={onlyPickup}
        pickup={pickup}
        destination={destination}
        onAddressResolved={handleAddressResolved}
      />
    </DialogComponent>
  );
});
