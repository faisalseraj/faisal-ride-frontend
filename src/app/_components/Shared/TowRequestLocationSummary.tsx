'use client';

import { Box, Button, Flex, HStack, Icon, Text, VStack } from '@chakra-ui/react';
import { Edit3, MapPin, Navigation, Truck, User } from 'lucide-react';

import ButtonComponent from '@/components/Buttons/Button';
import React from 'react';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useSelf } from '@/app/_hooks';

interface TowRequestLocationSummaryProps {
  towRequest: any;
  onEditAssignment?: () => void;
  onEditDestination?: () => void;
  onEditPickup?: () => void;
  showEditButtons?: boolean;
  userType?: string;
}

export default function TowRequestLocationSummary({
  towRequest,
  onEditAssignment,
  onEditDestination,
  onEditPickup,
  showEditButtons = true,
  userType,
}: TowRequestLocationSummaryProps) {
  const { self } = useSelf();
  const isTowManager = userType === 'tow-company-manager' || userType === 'tow-company-owner';
  const isRequester = userType === 'parking-spaces-provider-owner' || userType === 'parking-spaces-provider-manager';

  // Theme-aware colors
  const assignmentBg = useColorModeValue('blue.50', 'blue.900');
  const assignmentBorder = useColorModeValue('blue.200', 'blue.700');
  const assignmentText = useColorModeValue('blue.700', 'blue.300');
  const assignmentIcon = useColorModeValue('blue.500', 'blue.400');
  const pickupBg = useColorModeValue('green.50', 'green.900');
  const pickupBorder = useColorModeValue('green.200', 'green.700');
  const pickupText = useColorModeValue('green.700', 'green.300');
  const pickupIcon = useColorModeValue('green.500', 'green.400');
  const destinationBg = useColorModeValue('purple.50', 'purple.900');
  const destinationBorder = useColorModeValue('purple.200', 'purple.700');
  const destinationText = useColorModeValue('purple.700', 'purple.300');
  const destinationIcon = useColorModeValue('purple.500', 'purple.400');
  const towOperatorBg = useColorModeValue('orange.50', 'orange.900');
  const towOperatorBorder = useColorModeValue('orange.200', 'orange.700');
  const towOperatorText = useColorModeValue('orange.700', 'orange.300');
  const towOperatorIcon = useColorModeValue('orange.500', 'orange.400');
  const liveLocationBg = useColorModeValue('red.50', 'red.900');
  const liveLocationBorder = useColorModeValue('red.200', 'red.700');
  const liveLocationText = useColorModeValue('red.700', 'red.300');
  const liveLocationIcon = useColorModeValue('red.500', 'red.400');
  const detailText = useColorModeValue('gray.600', 'gray.400');
  const statusOrange = useColorModeValue('orange.500', 'orange.400');
  const statusGreen = useColorModeValue('green.500', 'green.400');
  const liveIndicator = useColorModeValue('red.500', 'red.400');

  return (
    <VStack gap={4} align="stretch">
      {/* Assignment Status */}
      {isTowManager && towRequest?.assignedTo && (
        <Box p={4} borderRadius="lg" borderWidth="1px" bg={assignmentBg} borderColor={assignmentBorder}>
          <Flex justify="space-between" align="center" mb={2}>
            <HStack>
              <Icon as={User} color={assignmentIcon} />
              <Text fontWeight="semibold" color={assignmentText}>
                Assigned To
              </Text>
            </HStack>
            {showEditButtons && onEditAssignment && (
              <ButtonComponent size="sm" variant="secondary" onClick={onEditAssignment}>
                <Edit3 size={16} /> Edit
              </ButtonComponent>
            )}
          </Flex>
          <VStack align="start" gap={1}>
            <Text fontSize="sm" color={detailText}>
              <strong>Operator:</strong> {towRequest.assignedToName || 'Unknown'}
            </Text>
            <Text fontSize="sm" color={detailText}>
              <strong>Email:</strong> {towRequest.assignedToEmail || 'Not provided'}
            </Text>
            <Text fontSize="sm" color={detailText}>
              <strong>Status:</strong>
              <Text as="span" color={towRequest.status === 'ASSIGNED' ? statusOrange : statusGreen} ml={1}>
                {towRequest.status}
              </Text>
            </Text>
          </VStack>
        </Box>
      )}

      {/* Pickup Location */}
      {towRequest?.location && (
        <Box p={4} borderRadius="lg" borderWidth="1px" bg={pickupBg} borderColor={pickupBorder}>
          <Flex justify="space-between" align="center" mb={2}>
            <HStack>
              <Icon as={MapPin} color={pickupIcon} />
              <Text fontWeight="semibold" color={pickupText}>
                Pickup Location
              </Text>
            </HStack>
            {showEditButtons && onEditPickup && (
              <ButtonComponent size="sm" variant="secondary" onClick={onEditPickup}>
                <Edit3 size={16} />
                Edit
              </ButtonComponent>
            )}
          </Flex>
          <VStack align="start" gap={1}>
            <Text fontSize="sm" color={detailText}>
              <strong>Address:</strong> {towRequest.location.address || 'Not specified'}
            </Text>
            <Text fontSize="sm" color={detailText}>
              <strong>City:</strong> {towRequest.location.city || 'Not specified'}
            </Text>
            <Text fontSize="sm" color={detailText}>
              <strong>Coordinates:</strong> {towRequest.location.lat}, {towRequest.location.lng}
            </Text>
          </VStack>
        </Box>
      )}

      {/* Destination Location */}
      {towRequest?.destination && (
        <Box p={4} borderRadius="lg" borderWidth="1px" bg={destinationBg} borderColor={destinationBorder}>
          <Flex justify="space-between" align="center" mb={2}>
            <HStack>
              <Icon as={Navigation} color={destinationIcon} />
              <Text fontWeight="semibold" color={destinationText}>
                Destination
              </Text>
            </HStack>
            {showEditButtons && onEditDestination && (
              <ButtonComponent size="sm" variant="secondary" onClick={onEditDestination}>
                <Edit3 size={16} />
                Edit
              </ButtonComponent>
            )}
          </Flex>
          <VStack align="start" gap={1}>
            <Text fontSize="sm" color={detailText}>
              <strong>Address:</strong> {towRequest.destination.address || 'Not specified'}
            </Text>
            <Text fontSize="sm" color={detailText}>
              <strong>City:</strong> {towRequest.destination.city || 'Not specified'}
            </Text>
            <Text fontSize="sm" color={detailText}>
              <strong>Coordinates:</strong> {towRequest.destination.lat}, {towRequest.destination.lng}
            </Text>
          </VStack>
        </Box>
      )}

      {/* Tow Operator Location */}
      {towRequest?.towOperatorLocation && (
        <Box p={4} borderRadius="lg" borderWidth="1px" bg={towOperatorBg} borderColor={towOperatorBorder}>
          <HStack mb={2}>
            <Icon as={Truck} color={towOperatorIcon} />
            <Text fontWeight="semibold" color={towOperatorText}>
              {self?.isTowOperator ? 'Your location' : 'Tow Operator Location'}
            </Text>
          </HStack>
          <VStack align="start" gap={1}>
            <Text fontSize="sm" color={detailText}>
              <strong>Address:</strong> {towRequest.towOperatorLocation.address || 'Not specified'}
            </Text>
            <Text fontSize="sm" color={detailText}>
              <strong>City:</strong> {towRequest.towOperatorLocation.city || 'Not specified'}
            </Text>
            <Text fontSize="sm" color={detailText}>
              <strong>Coordinates:</strong> {towRequest.towOperatorLocation.lat}, {towRequest.towOperatorLocation.lng}
            </Text>
          </VStack>
        </Box>
      )}

      {/* Live Location (when accepted) */}
      {towRequest?.liveLocation && towRequest?.status === 'ACCEPTED' && (
        <Box p={4} borderRadius="lg" borderWidth="1px" bg={liveLocationBg} borderColor={liveLocationBorder}>
          <HStack mb={2}>
            <Icon as={Truck} color={liveLocationIcon} />
            <Text fontWeight="semibold" color={liveLocationText}>
              Live Location (Real-time)
            </Text>
          </HStack>
          <VStack align="start" gap={1}>
            <Text fontSize="sm" color={detailText}>
              <strong>Address:</strong> {towRequest.liveLocation.address || 'Not specified'}
            </Text>
            <Text fontSize="sm" color={detailText}>
              <strong>City:</strong> {towRequest.liveLocation.city || 'Not specified'}
            </Text>
            <Text fontSize="sm" color={detailText}>
              <strong>Coordinates:</strong> {towRequest.liveLocation.lat}, {towRequest.liveLocation.lng}
            </Text>
            <Text fontSize="sm" color={liveIndicator} fontWeight="medium">
              🔴 Live tracking active
            </Text>
          </VStack>
        </Box>
      )}
    </VStack>
  );
}
