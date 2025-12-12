'use client';

import { Box, Button, HStack, Stack, Text, VStack } from '@chakra-ui/react';
import React, { useState } from 'react';
import { markVehiclePickedUp, updateTowRequestStatus } from '@/app/_services/tow-requests.service';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import BaseMap from './BaseMap';
import ButtonComponent from '@/components/Buttons/Button';
import DialogComponent from '@/components/Modal/DialogComponent';
import { MarkerF } from '@react-google-maps/api';
import MultiDirectionsModule from './MultiDirectionsModule';
import { VehicleStep } from '../Forms/steps';
import { toaster } from '@/components/ui/toaster';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useFormContext } from 'react-hook-form';
import { useGoogleMaps } from '@/app/_hooks/useGoogleMaps';
import { useSelf } from '@/app/_hooks/useSelf';
import { useTowOperatorLocation } from '@/app/_hooks/useTowOperatorLocation';

interface EnhancedTowRequestMapProps {
  towRequest?: any;
  showLiveLocation?: boolean;
  height?: string;
  setIsOpenVinStep?: (isOpen: boolean) => void;
}

export default function EnhancedTowRequestMap({
  towRequest,
  showLiveLocation = true,
  height = '400px',
  setIsOpenVinStep,
}: EnhancedTowRequestMapProps) {
  const { self } = useSelf();
  // Make form context optional - it might not be available in all contexts
  const formContext = useFormContext();
  const watch = formContext?.watch || (() => ({}));
  const { isLoaded, loadError } = useGoogleMaps();
  // Theme-aware colors
  const statusBg = useColorModeValue('blue.50', 'blue.900');
  const statusBorder = useColorModeValue('blue.200', 'blue.700');
  const statusText = useColorModeValue('blue.700', 'blue.300');
  const statusSubText = useColorModeValue('blue.600', 'blue.400');
  const trackingBg = useColorModeValue('green.50', 'green.900');
  const trackingBorder = useColorModeValue('green.200', 'green.700');
  const trackingText = useColorModeValue('green.700', 'green.300');
  const trackingSubText = useColorModeValue('green.600', 'green.400');
  const mapBorder = useColorModeValue('gray.200', 'gray.600');

  // Check user types
  const isTowOperator = self?.userType === 'tow-company-employee' && self?.isTowOperator;
  const isTowRequester = self?.userType === 'tow-requester';
  const isParkingSpaceProvider = self?.userType?.includes('parking-spaces-provider');
  const isViewer = isTowRequester || isParkingSpaceProvider; // Users who can view but not control tracking

  // Hook for tow operators to update their location
  const {
    currentLocation: realTimeLocation,
    isTracking,
    updateCurrentLocation,
    startTracking,
    stopTracking,
  } = useTowOperatorLocation(towRequest?.id || towRequest?._id);

  // Helper function to safely create Google Maps Size
  const createGoogleMapsSize = React.useCallback((width: number, height: number) => {
    if (typeof window !== 'undefined' && window.google?.maps?.Size) {
      return new window.google.maps.Size(width, height);
    }
    return undefined;
  }, []);

  // Helper function to safely create Google Maps Point
  const createGoogleMapsPoint = React.useCallback((x: number, y: number) => {
    if (typeof window !== 'undefined' && window.google?.maps?.Point) {
      return new window.google.maps.Point(x, y);
    }
    return undefined;
  }, []);

  // Get locations from towRequest or form context
  const pickup = React.useMemo(() => {
    if (towRequest?.location) {
      return {
        lat: Number(towRequest.location.lat),
        lng: Number(towRequest.location.lng),
      };
    }
    // Only try to get from form context if it's available
    if (formContext) {
      const location = watch('location');
      return location?.lat && location?.lng
        ? {
            lat: Number(location.lat),
            lng: Number(location.lng),
          }
        : null;
    }
    return null;
  }, [towRequest?.location, formContext, watch('location')]);

  const destination = React.useMemo(() => {
    if (towRequest?.destination) {
      return {
        lat: Number(towRequest.destination.lat),
        lng: Number(towRequest.destination.lng),
      };
    }
    // Only try to get from form context if it's available
    if (formContext) {
      const dest = watch('destination');
      return dest?.lat && dest?.lng
        ? {
            lat: Number(dest.lat),
            lng: Number(dest.lng),
          }
        : null;
    }
    return null;
  }, [towRequest?.destination, formContext, watch('destination')]);

  const towOperatorLocation = React.useMemo(() => {
    // Use real-time location if available (production)

    if (towRequest?.towOperatorLocation) {
      return {
        lat: Number(towRequest.towOperatorLocation.lat),
        lng: Number(towRequest.towOperatorLocation.lng),
      };
    }
    // Only try to get from form context if it's available
    if (formContext) {
      const towOp = watch('towOperatorLocation');
      return towOp?.lat && towOp?.lng
        ? {
            lat: Number(towOp.lat),
            lng: Number(towOp.lng),
          }
        : null;
    }
    return null;
  }, [towRequest?.towOperatorLocation, formContext, watch('towOperatorLocation')]);

  const liveLocation = React.useMemo(() => {
    // Prefer real-time location from hook if available
    if (realTimeLocation) {
      return {
        lat: realTimeLocation.lat,
        lng: realTimeLocation.lng,
      };
    }
    if (towRequest?.liveLocation) {
      return {
        lat: Number(towRequest.liveLocation.lat),
        lng: Number(towRequest.liveLocation.lng),
      };
    }
    // Only try to get from form context if it's available
    if (formContext) {
      const live = watch('liveLocation');
      return live?.lat && live?.lng
        ? {
            lat: Number(live.lat),
            lng: Number(live.lng),
          }
        : null;
    }
    return null;
  }, [realTimeLocation, towRequest?.liveLocation, formContext, watch('liveLocation')]);

  // Calculate distance between two coordinates (Haversine formula) in kilometers
  const calculateDistance = React.useCallback((lat1: number, lng1: number, lat2: number, lng2: number): number => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }, []);

  // Check if live location is within 1 KM of pickup
  const isNearPickup = React.useMemo(() => {
    if (!liveLocation || !pickup || towRequest?.isVehiclePickedUp) return false;
    const distance = calculateDistance(liveLocation.lat, liveLocation.lng, pickup.lat, pickup.lng);
    return distance <= 1; // 1 KM radius
  }, [liveLocation, pickup, towRequest?.isVehiclePickedUp, calculateDistance]);

  const queryClient = useQueryClient();
  const markPickedUpMutation = useMutation({
    mutationFn: async () => {
      if (!towRequest?.id && !towRequest?._id) throw new Error('Tow request ID is required');
      const towRequestId = towRequest.id || towRequest._id;

      // Mark vehicle as picked up
      const result = await markVehiclePickedUp(towRequestId);

      // Also update status to IN_PROGRESS if not already
      if (towRequest?.status !== 'IN_PROGRESS') {
        await updateTowRequestStatus({ towRequestId, status: 'IN_PROGRESS' });
      }

      return result;
    },
    onSuccess: () => {
      toaster.create({
        title: 'Vehicle Picked Up',
        description: 'Vehicle has been marked as picked up and tow is now in progress',
        type: 'success',
        duration: 3000,
      });

      // Invalidate queries to refetch updated data
        queryClient.invalidateQueries({ queryKey: ['tow-request', towRequest?.id || towRequest?._id] });
      queryClient.invalidateQueries({ predicate: ({ queryKey }) => queryKey[0] === 'all tow requests' });

      if (isTracking) {
        setIsOpenVinStep && setIsOpenVinStep(true);
      }
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error',
        description: error?.message || 'Failed to mark vehicle as picked up',
        type: 'error',
        duration: 5000,
      });
    },
  });
  // Calculate center point for map
  const center = React.useMemo(() => {
    // const locations = [pickup, destination, towOperatorLocation, liveLocation].filter(Boolean);
    // if (locations.length === 0) return { lat: 40.7128, lng: -74.006 }; // Default to NYC

    // const avgLat = locations.reduce((sum, loc) => sum + loc!.lat, 0) / locations.length;
    // const avgLng = locations.reduce((sum, loc) => sum + loc!.lng, 0) / locations.length;
    return { lat: pickup?.lat!, lng: pickup?.lng! };
  }, [pickup, destination, towOperatorLocation, liveLocation]);

  const onMarkPickedUp = async () => {
    if (!towRequest?.isVehiclePickedUp) {
      await markPickedUpMutation.mutateAsync();
    }
  };

  // Show loading or error states
  if (loadError) return <div>Map failed to load</div>;
  if (!isLoaded) return <div>Loading map…</div>;

  return (
    <VStack gap={4} align="stretch">
      {/* Location Tracking Status and Controls */}
      {(isTowOperator || self?.id?.toString() === towRequest?.assignedTo?.toString()) &&
        !['COMPLETED', 'CANCELLED'].includes(towRequest.status) && (
          <Box p={4} bg={trackingBg} borderRadius="md" borderWidth="1px" borderColor={trackingBorder}>
            <VStack gap={3}>
              <Text fontSize="sm" fontWeight="bold" color={trackingText}>
                📍 Location Tracking
              </Text>

              {/* Status message based on tow request status */}
              {towRequest && ['IN_PROGRESS'].includes(towRequest.status) ? (
                <Text fontSize="xs" color={trackingSubText}>
                  {isTracking
                    ? 'Your location is being tracked and shared with managers and requesters.'
                    : 'Click "Start Tracking" to share your live location. Click "Vehicle Picked Up" when you reach the pickup spot.'}
                </Text>
              ) : towRequest && destination?.lat && destination?.lng && towRequest.status === 'ACCEPTED' ? (
                <Text fontSize="xs" color={trackingSubText}>
                  Start tracking your location and click "Vehicle Picked Up" once you reach the pickup spot.
                </Text>
              ) : (
                <Text fontSize="xs" color={trackingSubText}>
                  Location tracking will be available once the destination is set and tow is accepted.
                  {towRequest && (
                    <>
                      {' '}
                      Current status:{' '}
                      <Text as="span" fontWeight="bold">
                        {towRequest.status}
                      </Text>
                    </>
                  )}
                </Text>
              )}

              {/* Show current location if tracking */}
              {isTracking && realTimeLocation && (
                <Text fontSize="xs" color={trackingSubText}>
                  Current: {realTimeLocation.lat.toFixed(6)}, {realTimeLocation.lng.toFixed(6)}
                </Text>
              )}

              {/* Controls - show when destination exists (lat/lng) for ACCEPTED or IN_PROGRESS requests */}
              {towRequest &&
                destination?.lat &&
                destination?.lng &&
                ['ACCEPTED', 'IN_PROGRESS'].includes(towRequest.status) && (
                <VStack gap={2} align="stretch">
                    {/* Location tracking controls - only show when in progress */}
                    {
                  <HStack gap={2}>
                    <ButtonComponent
                      size="sm"
                      colorScheme="green"
                      onClick={updateCurrentLocation}
                      loading={isTracking}
                      disabled={isTracking}
                    >
                      {isTracking ? 'Tracking...' : 'Update Location'}
                    </ButtonComponent>
                    <ButtonComponent
                      size="sm"
                      variant="secondary"
                      onClick={isTracking ? stopTracking : startTracking}
                      colorScheme="green"
                    >
                      {isTracking ? 'Stop Tracking' : 'Start Tracking'}
                    </ButtonComponent>
                  </HStack>
                    }

                    {/* Vehicle Pickup Button - show when destination exists and vehicle not picked up yet */}
                  {!towRequest?.isVehiclePickedUp && setIsOpenVinStep && (
                    <ButtonComponent
                      size="sm"
                      variant="secondary"
                      onClick={onMarkPickedUp}
                      loading={markPickedUpMutation.isPending}
                    >
                      🚗 Vehicle Picked Up
                    </ButtonComponent>
                  )}

                  {/* Show status if already picked up */}
                  {towRequest?.isVehiclePickedUp && (
                    <Text fontSize="xs" color={trackingSubText}>
                      ✅ Vehicle has been picked up
                    </Text>
                  )}
                </VStack>
              )}

              {/* Active tracking indicator */}
              {isTracking && (
                <Text fontSize="xs" color={trackingSubText}>
                  ✅ Location tracking active - Your position is being shared
                </Text>
              )}
            </VStack>
          </Box>
        )}

      {/* Status indicator for viewers (tow requesters and parking space providers) */}
      {isViewer && towRequest && !['COMPLETED', 'CANCELLED'].includes(towRequest.status) && (
          <Box p={4} bg={statusBg} borderRadius="md" borderWidth="1px" borderColor={statusBorder}>
          <VStack gap={2} align="stretch">
              <Text fontSize="sm" fontWeight="bold" color={statusText}>
              📍 Tow Request Status
            </Text>
            <Text fontSize="xs" color={statusSubText}>
              {towRequest.status === 'IN_PROGRESS' && towRequest.isVehiclePickedUp && liveLocation
                ? '🚗 Vehicle has been picked up! The tow operator is heading to the destination. Track their live location on the map below.'
                : towRequest.status === 'IN_PROGRESS' && towRequest.isVehiclePickedUp
                ? '🚗 Vehicle has been picked up! The operator is heading to the destination.'
                : towRequest.status === 'IN_PROGRESS' && liveLocation
                ? '🚛 The tow operator is on the way to pick up the vehicle. You can track their live location on the map below.'
                : towRequest.status === 'IN_PROGRESS'
                ? '🚛 The tow is in progress. Live location will appear once the operator starts tracking.'
                : towRequest.status === 'ACCEPTED'
                ? '✅ Your tow request has been accepted. The operator will start tracking their location soon.'
                : towRequest.status === 'ASSIGNED'
                ? '📋 A tow operator has been assigned to your request.'
                : towRequest.status === 'PENDING_ASSIGNMENT'
                ? '⏳ Your request is pending assignment to a tow operator.'
                : `Current status: ${towRequest.status}`}
              </Text>
            {liveLocation && towRequest.status === 'IN_PROGRESS' && (
              <Text fontSize="xs" color={statusSubText}>
                🔴 Live location is being updated in real-time
              </Text>
            )}
            </VStack>
          </Box>
        )}

      <Box height={height} width="100%" borderRadius="lg" overflow="hidden" borderWidth="1px" borderColor={mapBorder}>
        <BaseMap current={center}>
          {/* Pickup Location Marker */}
          {pickup && (
            <MarkerF
              position={pickup}
              title="Pickup Location"
              icon={{
                url:
                  'data:image/svg+xml;charset=UTF-8,' +
                  encodeURIComponent(`
                <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="16" cy="16" r="12" fill="#10B981" stroke="#ffffff" stroke-width="2"/>
                  <text x="16" y="20" text-anchor="middle" fill="white" font-size="12" font-weight="bold">P</text>
                </svg>
              `),
                scaledSize: createGoogleMapsSize(32, 32),
                anchor: createGoogleMapsPoint(16, 16),
              }}
            />
          )}

          {/* Destination Marker */}
          {destination && (
            <MarkerF
              position={destination}
              title="Destination"
              icon={{
                url:
                  'data:image/svg+xml;charset=UTF-8,' +
                  encodeURIComponent(`
                <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="16" cy="16" r="12" fill="#8B5CF6" stroke="#ffffff" stroke-width="2"/>
                  <text x="16" y="20" text-anchor="middle" fill="white" font-size="12" font-weight="bold">D</text>
                </svg>
              `),
                scaledSize: createGoogleMapsSize(32, 32),
                anchor: createGoogleMapsPoint(16, 16),
              }}
            />
          )}

          {/* Tow Operator Location Marker */}
          {towOperatorLocation && (
            <MarkerF
              position={towOperatorLocation}
              title={self?.isTowOperator ? 'Your location' : 'Tow Operator Location'}
              icon={{
                url:
                  'data:image/svg+xml;charset=UTF-8,' +
                  encodeURIComponent(`
                <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="16" cy="16" r="12" fill="#F59E0B" stroke="#ffffff" stroke-width="2"/>
                  <text x="16" y="20" text-anchor="middle" fill="white" font-size="12" font-weight="bold">T</text>
                </svg>
              `),
                scaledSize: createGoogleMapsSize(32, 32),
                anchor: createGoogleMapsPoint(16, 16),
              }}
            />
          )}

          {/* Live Location Marker (when accepted or in progress) */}
          {liveLocation && (towRequest?.status === 'ACCEPTED' || towRequest?.status === 'IN_PROGRESS') && (
            <MarkerF
              position={liveLocation}
              title="Live Location (Real-time)"
              icon={{
                url:
                  'data:image/svg+xml;charset=UTF-8,' +
                  encodeURIComponent(`
                <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="16" cy="16" r="12" fill="#EF4444" stroke="#ffffff" stroke-width="2"/>
                  <circle cx="16" cy="16" r="6" fill="#ffffff" opacity="0.8">
                    <animate attributeName="r" values="6;12;6" dur="2s" repeatCount="indefinite"/>
                    <animate attributeName="opacity" values="0.8;0;0.8" dur="2s" repeatCount="indefinite"/>
                  </circle>
                  <text x="16" y="20" text-anchor="middle" fill="white" font-size="10" font-weight="bold">L</text>
                </svg>
              `),
                scaledSize: createGoogleMapsSize(32, 32),
                anchor: createGoogleMapsPoint(16, 16),
              }}
            />
          )}

          {/* Directions between locations */}
          <MultiDirectionsModule
            pickup={pickup}
            destination={destination}
            towOperatorLocation={
              towRequest?.isVehiclePickedUp && liveLocation
                ? liveLocation // If vehicle picked up, show directions from live location to destination
                : liveLocation || towOperatorLocation // Otherwise, show from pickup to destination (or live/tow operator location)
            }
            isVehiclePickedUp={towRequest?.isVehiclePickedUp || false}
          />
        </BaseMap>
      </Box>
    </VStack>
  );
}
