'use client';

import { useState, useEffect, useCallback } from 'react';
import { Box, VStack, HStack, Text, Spinner, Center } from '@chakra-ui/react';
import { MarkerF } from '@react-google-maps/api';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { Button } from '@/components/ui/button';
import BaseMap from '@/app/_components/maps/BaseMap';
import { SearchBox } from '@/app/_components/maps/SearchBox';
import { useGoogleMaps } from '@/app/_hooks/useGoogleMaps';

interface LocationPickerDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (location: { address: string; latitude: number; longitude: number }) => void;
  title: string;
  initialLocation?: { address: string; latitude: number; longitude: number } | null;
}

export const LocationPickerDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  initialLocation,
}: LocationPickerDialogProps) => {
  const { isLoaded } = useGoogleMaps();
  const [selectedLocation, setSelectedLocation] = useState<google.maps.LatLngLiteral | null>(
    initialLocation ? { lat: initialLocation.latitude, lng: initialLocation.longitude } : null
  );
  const [address, setAddress] = useState<string>(initialLocation?.address || '');
  const [isResolvingAddress, setIsResolvingAddress] = useState(false);

  // Helper function to resolve address from coordinates
  const resolveAddressFromCoords = useCallback((loc: google.maps.LatLngLiteral) => {
    if (typeof window === 'undefined' || !window.google?.maps?.Geocoder) return;
    
    setIsResolvingAddress(true);
    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ location: loc }, (results, status) => {
      setIsResolvingAddress(false);
      if (status === 'OK' && results?.[0]) {
        setAddress(results[0].formatted_address || '');
      }
    });
  }, []);

  // Get user's current location on mount
  useEffect(() => {
    if (isOpen && !selectedLocation && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setSelectedLocation(loc);
          resolveAddressFromCoords(loc);
        },
        () => {
          // If geolocation fails, use default center
          setSelectedLocation({ lat: 24.8607, lng: 67.0011 });
        }
      );
    }
  }, [isOpen, selectedLocation, resolveAddressFromCoords]);

  // Reset when dialog opens/closes
  useEffect(() => {
    if (isOpen && initialLocation) {
      setSelectedLocation({ lat: initialLocation.latitude, lng: initialLocation.longitude });
      setAddress(initialLocation.address);
    } else if (!isOpen) {
      setSelectedLocation(null);
      setAddress('');
    }
  }, [isOpen, initialLocation]);

  const handlePlaceSelected = useCallback((latLng: { lat: number; lng: number }, selectedAddress?: string) => {
    setSelectedLocation(latLng);
    if (selectedAddress) {
      setAddress(selectedAddress);
    } else {
      resolveAddressFromCoords(latLng);
    }
  }, [resolveAddressFromCoords]);

  const handleMapClick = useCallback((e: google.maps.MapMouseEvent) => {
    if (e.latLng) {
      const latLng = { lat: e.latLng.lat(), lng: e.latLng.lng() };
      setSelectedLocation(latLng);
      resolveAddressFromCoords(latLng);
    }
  }, [resolveAddressFromCoords]);

  const handleConfirm = () => {
    if (selectedLocation && address) {
      onConfirm({
        address,
        latitude: selectedLocation.lat,
        longitude: selectedLocation.lng,
      });
      onClose();
    }
  };

  return (
    <DialogComponent
      isOpen={isOpen}
      onOpenChange={(details) => !details.open && onClose()}
      title={title}
      size="xl"
    >
      <VStack gap={4} align="stretch">
        {!isLoaded ? (
          <Center py={10}>
            <Spinner size="xl" />
          </Center>
        ) : (
          <>
            <Box borderRadius="xl" overflow="hidden" h="400px" position="relative">
              <BaseMap onClick={handleMapClick} current={selectedLocation} height="400px">
                <SearchBox
                  placeholder="Search for a location..."
                  onPlaceSelected={handlePlaceSelected}
                />
                {selectedLocation && (
                  <MarkerF
                    position={selectedLocation}
                    label={{ text: '📍', color: 'white', fontWeight: 'bold' }}
                  />
                )}
              </BaseMap>
            </Box>

            {isResolvingAddress ? (
              <HStack gap={2} p={3} borderRadius="lg" bg="gray.50" _dark={{ bg: 'gray.800' }}>
                <Spinner size="sm" />
                <Text fontSize="sm" color="gray.600" _dark={{ color: 'gray.400' }}>
                  Resolving address...
                </Text>
              </HStack>
            ) : address ? (
              <Box p={3} borderRadius="lg" bg="teal.50" _dark={{ bg: 'teal.900/20' }} borderWidth="1px" borderColor="teal.200" >
                <Text fontSize="sm" fontWeight="600" color="teal.700" _dark={{ color: 'teal.300' }} mb={1}>
                  Selected Location:
                </Text>
                <Text fontSize="sm" color="teal.600" _dark={{ color: 'teal.400' }}>
                  {address}
                </Text>
              </Box>
            ) : (
              <Box p={3} borderRadius="lg" bg="gray.50" _dark={{ bg: 'gray.800' }}>
                <Text fontSize="sm" color="gray.600" _dark={{ color: 'gray.400' }}>
                  Click on the map or search for a location
                </Text>
              </Box>
            )}
          </>
        )}
      </VStack>

      <MainFooter>
        <HStack gap={3} justify="flex-end" w="100%">
          <Button variant="ghost" colorPalette="gray" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="solid"
            colorPalette="teal"
            onClick={handleConfirm}
            disabled={!selectedLocation || !address}
          >
            Confirm Location
          </Button>
        </HStack>
      </MainFooter>
    </DialogComponent>
  );
};

