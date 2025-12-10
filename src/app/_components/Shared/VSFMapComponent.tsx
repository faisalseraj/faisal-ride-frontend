'use client';

import { Box, ButtonGroup, Flex, HStack, Text, VStack, useBreakpointValue } from '@chakra-ui/react';
import React, { useCallback, useMemo, useState } from 'react';

import ButtonComponent from '@/components/Buttons/Button';
import { VSF } from '@/app/_services/vsf.service';
import { VSFGoogleMapComponent } from './GoogleMapComponent';
import { useColorModeValue } from '@/components/ui/color-mode';

interface VSFMapComponentProps {
  vsfs: VSF[];
  selectedVsf?: VSF | null;
  onVsfSelect?: (vsf: VSF | null) => void;
  height?: string;
  showSelection?: boolean;
  title?: string;
  defaultTowOperatorLocation?: google.maps.LatLngLiteral | null;
  defaultPickup?: google.maps.LatLngLiteral | null;
}

interface MapMarker {
  vsf: VSF;
  position: { lat: number; lng: number };
}

export function VSFMapComponent({
  vsfs,
  selectedVsf,
  onVsfSelect,
  height = '70vh',
  showSelection = true,
  title = 'VSF Locations',
  defaultTowOperatorLocation,
  defaultPickup,
}: VSFMapComponentProps) {
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number }>({ lat: 30.2672, lng: -97.7431 }); // Austin, TX default
  const [pendingSelection, setPendingSelection] = useState<VSF | null>(null);

  // Responsive design
  const isMobile = useBreakpointValue({ base: true, md: false });
  const mapHeight = useBreakpointValue({ base: '50vh', md: height });

  // Theme colors
  const textColor = useColorModeValue('gray.700', 'gray.200');
  const secondaryTextColor = useColorModeValue('gray.600', 'gray.400');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const selectedBg = useColorModeValue('blue.50', 'blue.900');
  const selectedBorder = useColorModeValue('blue.500', 'blue.400');
  const hoverBg = useColorModeValue('gray.50', 'gray.700');
  const cardBg = useColorModeValue('white', 'gray.800');
  const [towOperatorLocation, setTowOperatorLocation] = React.useState<google.maps.LatLngLiteral | null>(
    defaultTowOperatorLocation as any
  );

  const [pickup, setPickup] = React.useState<google.maps.LatLngLiteral | null>(defaultPickup as any);
  const [destination, setDestination] = React.useState<google.maps.LatLngLiteral | null>(null);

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

  // No longer needed - handled by GoogleMapComponent

  // Filter VSFs with valid coordinates and create markers
  const markers = useMemo(() => {
    return [
      ...vsfs
        .filter((vsf) => vsf.lat && vsf.lng && !isNaN(vsf.lat) && !isNaN(vsf.lng))
        .map((vsf) => ({
          vsf,
          position: { lat: vsf.lat!, lng: vsf.lng! },
        })),
    ];
  }, [vsfs]);

  // Update map center when markers change
  useMemo(() => {
    if (markers.length > 0) {
      const avgLat = markers.reduce((sum, marker) => sum + marker.position.lat, 0) / markers.length;
      const avgLng = markers.reduce((sum, marker) => sum + marker.position.lng, 0) / markers.length;
      setMapCenter({ lat: avgLat, lng: avgLng });
    }
  }, [markers]);

  // Map options and styles handled by GoogleMapComponent

  // Handle VSF selection from list (sets pending selection)
  const handleVsfSelect = useCallback((vsf: VSF) => {
    setPendingSelection(vsf);
  }, []);

  // Clear selection
  const handleClearSelection = useCallback(() => {
    setPendingSelection(null);
    if (onVsfSelect) {
      onVsfSelect(null);
    }
  }, [onVsfSelect]);

  // Confirm selection
  const handleConfirmSelection = useCallback(() => {
    if (pendingSelection && onVsfSelect) {
      onVsfSelect(pendingSelection);
      setPendingSelection(null);
    }
  }, [pendingSelection, onVsfSelect]);

  // Error handling and loading states handled by GoogleMapComponent

  return (
    <VStack gap={4} align="stretch" h="full">
      {/* Header */}
      <Flex justify="space-between" align="center" wrap="wrap" gap={2}>
        <VStack align="start" gap={1}>
          <Text fontSize="lg" fontWeight="semibold" color={textColor}>
            {title} ({markers.length} locations)
          </Text>
          {pendingSelection && (
            <Text fontSize="sm" color="orange.500" fontWeight="medium">
              Selected: {pendingSelection.companyName || pendingSelection.name} - Click "Confirm Selection" to proceed
            </Text>
          )}
        </VStack>
        {showSelection && (selectedVsf || pendingSelection) && (
          <ButtonGroup>
            {pendingSelection && (
              <ButtonComponent size="sm" colorScheme="green" onClick={handleConfirmSelection}>
                Confirm Selection
              </ButtonComponent>
            )}
            <ButtonComponent size="sm" variant="secondary" onClick={handleClearSelection}>
              {pendingSelection ? 'Cancel' : 'Clear Selection'}
            </ButtonComponent>
          </ButtonGroup>
        )}
      </Flex>

      {/* Map and List Layout */}
      <Flex direction={isMobile ? 'column' : 'row'} gap={4} h="full">
        {/* Map */}
        <Box flex={isMobile ? 'none' : '1'}>
          <VSFGoogleMapComponent
            markers={markers as any}
            selectedVsf={pendingSelection || selectedVsf}
            onVsfSelect={handleVsfSelect}
            showSelection={showSelection}
            height={mapHeight}
            mapCenter={mapCenter}
            zoom={markers.length === 1 ? 15 : 10}
            towOperatorLocation={towOperatorLocation}
            pickup={pickup}
          />
        </Box>

        {/* VSF List (Desktop only) */}
        {!isMobile && (
          <Box
            w="300px"
            maxH="100%"
            overflowY="auto"
            border="1px solid"
            borderColor={borderColor}
            rounded="lg"
            p={2}
            bg={cardBg}
          >
            <VStack gap={2} align="stretch">
              {markers
                ?.filter((marker: any) => marker?.vsf?._id !== undefined)
                .map((marker: any, index: number) => (
                  <Box
                    key={marker.vsf._id || index}
                    p={3}
                    border="1px solid"
                    borderColor={
                      marker.vsf._id === (pendingSelection?._id || selectedVsf?._id) ? selectedBorder : borderColor
                    }
                    bg={marker.vsf._id === (pendingSelection?._id || selectedVsf?._id) ? selectedBg : cardBg}
                    rounded="md"
                    cursor="pointer"
                    onClick={() => handleVsfSelect(marker.vsf)}
                    _hover={{ bg: hoverBg }}
                  >
                    <HStack justify="space-between" mb={1}>
                      <Text fontWeight="semibold" fontSize="sm" color={textColor}>
                        {marker.vsf.companyName || marker.vsf.name}
                      </Text>
                      <Box
                        w={6}
                        h={6}
                        borderRadius="full"
                        bg={marker.vsf._id === (pendingSelection?._id || selectedVsf?._id) ? 'blue.500' : 'red.500'}
                        color="white"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        fontSize="xs"
                        fontWeight="bold"
                      >
                        {index + 1}
                      </Box>
                    </HStack>
                    <Text fontSize="xs" color={secondaryTextColor} mb={1}>
                      MCR: {marker.vsf.mcrNumber}
                    </Text>
                    {marker.vsf.distance && (
                      <Text fontSize="xs" color="blue.500" mb={1}>
                        Distance: {(marker.vsf.distance / 1000).toFixed(1)} km
                      </Text>
                    )}
                    <Text fontSize="xs" color={secondaryTextColor} truncate>
                      {marker.vsf.physicalAddress}, {marker.vsf.city}, {marker.vsf.state}
                    </Text>
                  </Box>
                ))}
            </VStack>
          </Box>
        )}
      </Flex>

      {/* Mobile VSF List */}
      {isMobile && (
        <Box maxH="200px" overflowY="auto" border="1px solid" borderColor={borderColor} rounded="lg" p={2} bg={cardBg}>
          <VStack gap={2} align="stretch">
            {markers
              ?.filter((marker: any) => marker?.vsf?._id !== undefined)
              .map((marker: any, index: number) => (
                <Box
                  key={marker.vsf._id || index}
                  p={3}
                  border="1px solid"
                  borderColor={marker.vsf._id === (pendingSelection?._id || selectedVsf?._id) ? selectedBorder : borderColor}
                  bg={marker.vsf._id === (pendingSelection?._id || selectedVsf?._id) ? selectedBg : cardBg}
                  rounded="md"
                  cursor="pointer"
                  onClick={() => handleVsfSelect(marker.vsf)}
                  _hover={{ bg: hoverBg }}
                >
                  <HStack justify="space-between" mb={1}>
                    <Text fontWeight="semibold" fontSize="sm" color={textColor} truncate>
                      {marker.vsf.companyName || marker.vsf.name}
                    </Text>
                    <Box
                      w={6}
                      h={6}
                      borderRadius="full"
                      bg={marker.vsf._id === (pendingSelection?._id || selectedVsf?._id) ? 'blue.500' : 'red.500'}
                      color="white"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      fontSize="xs"
                      fontWeight="bold"
                    >
                      {index + 1}
                    </Box>
                  </HStack>
                  <Text fontSize="xs" color={secondaryTextColor} mb={1}>
                    MCR: {marker.vsf.mcrNumber}
                  </Text>
                  {marker.vsf.distance && (
                    <Text fontSize="xs" color="blue.500" mb={1}>
                      Distance: {(marker.vsf.distance / 1000).toFixed(1)} km
                    </Text>
                  )}
                  <Text fontSize="xs" color={secondaryTextColor} truncate>
                    {marker.vsf.physicalAddress}, {marker.vsf.city}, {marker.vsf.state}
                  </Text>
                </Box>
              ))}
          </VStack>
        </Box>
      )}
    </VStack>
  );
}
