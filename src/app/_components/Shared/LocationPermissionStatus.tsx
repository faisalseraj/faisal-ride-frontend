'use client';

import { Box, Button, HStack, Text } from '@chakra-ui/react';

import ButtonComponent from '@/components/Buttons/Button';
import { MapPin } from 'lucide-react';
import React from 'react';
import { useLocation } from '@/app/_hooks/useLocation';

interface LocationPermissionStatusProps {
  showRetryButton?: boolean;
  compact?: boolean;
}

export const LocationPermissionStatus: React.FC<LocationPermissionStatusProps> = ({ 
  showRetryButton = true, 
  compact = false 
}) => {
  const {
    isSupported,
    permission,
    isLoading,
    error,
    requestLocation,
  } = useLocation();

  if (!isSupported) {
    return (
      <Box p={compact ? 2 : 4} bg="red.50" border="1px solid" borderColor="red.200" borderRadius="md">
        <HStack>
          <MapPin size={16} color="#dc2626" />
          <Text fontSize={compact ? "xs" : "sm"} color="red.600">
            Location not supported by this browser
          </Text>
        </HStack>
      </Box>
    );
  }

  if (isLoading) {
    return (
      <Box p={compact ? 2 : 4} bg="yellow.50" border="1px solid" borderColor="yellow.200" borderRadius="md">
        <HStack>
          <MapPin size={16} color="#ca8a04" />
          <Text fontSize={compact ? "xs" : "sm"} color="yellow.700">
            Getting your location...
          </Text>
        </HStack>
      </Box>
    );
  }

  if (permission === 'granted') {
    return (
      <Box p={compact ? 2 : 4} bg="green.50" border="1px solid" borderColor="green.200" borderRadius="md">
        <HStack>
          <MapPin size={16} color="#16a34a" />
          <Text fontSize={compact ? "xs" : "sm"} color="green.700">
            Location access granted ✓
          </Text>
        </HStack>
      </Box>
    );
  }

  if (permission === 'denied' || error) {
    return (
      <Box p={compact ? 2 : 4} bg="red.50" border="1px solid" borderColor="red.200" borderRadius="md">
        <HStack justify="space-between">
          <HStack>
            <MapPin size={16} color="#dc2626" />
            <Text fontSize={compact ? "xs" : "sm"} color="red.600">
              Location access denied
            </Text>
          </HStack>
          {showRetryButton && (
            <ButtonComponent
              size="sm"
              variant="outline"
              onClick={requestLocation}
              isLoading={isLoading}
            >
              Try Again
            </ButtonComponent>
          )}
        </HStack>
        {error && (
          <Text fontSize="xs" color="red.600" mt={1}>
            {error}
          </Text>
        )}
      </Box>
    );
  }

  return (
    <Box p={compact ? 2 : 4} bg="yellow.50" border="1px solid" borderColor="yellow.200" borderRadius="md">
      <HStack>
        <MapPin size={16} color="#ca8a04" />
        <Text fontSize={compact ? "xs" : "sm"} color="yellow.700">
          Requesting location access...
        </Text>
      </HStack>
    </Box>
  );
};
