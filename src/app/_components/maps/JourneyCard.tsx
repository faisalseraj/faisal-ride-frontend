'use client';

import { Box, Circle, HStack, Progress, Skeleton, Text, VStack, useToken } from '@chakra-ui/react';

import React from 'react';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useFormContext } from 'react-hook-form';

interface Props {
  towOperatorLocation: string | null;
  pickup: string | null;
  destination: string | null;
}
const shorten = (address: string | null): string => {
  if (!address) return '';
  const parts = address.split(',');
  return parts.slice(0, 2).join(',');
};
export const AddressText = ({ label, value }: { label: string; value: string | null }) => {
  const labelColor = useColorModeValue('gray.500', 'gray.400');
  const textColor = useColorModeValue('gray.900', 'white');
  
  return (
    <VStack gap={0} maxW={{ base: "200px", sm: "250px" }} align="flex-start" minW={{ base: "120px", sm: "150px" }}>
      <Text fontSize="xs" color={labelColor}>
        {label}
      </Text>
      {value ? (
        <Text fontWeight="bold" fontSize="sm" color={textColor}>
          {shorten(value)}
        </Text>
      ) : (
        <Skeleton height="24px" width="100px" borderRadius="md" />
      )}
    </VStack>
  );
};

export const JourneyCard = React.memo(function JourneyCard({ towOperatorLocation, pickup, destination }: Props) {
  const { watch } = useFormContext?.() ?? { watch: () => 0 }; // ✅ safeguard if no form context
  const mile1: number = watch('charges.unloadedEnrouteMileage.quantity') || 0;
  const mile2: number = watch('charges.loadedHookedMileage.quantity') || 0;
  const totalMiles = (Number(mile1) || 0) + (Number(mile2) || 0);

  const [green500] = useToken('colors', ['green.500']);
  
  // Theme-aware colors
  const cardBg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const progressBg = useColorModeValue('gray.200', 'gray.600');
  const labelColor = useColorModeValue('gray.500', 'gray.400');
  const textColor = useColorModeValue('gray.900', 'white');
  const greenText = useColorModeValue('green.600', 'green.400');
  const greenBg = useColorModeValue('green.50', 'green.900');
  const greenBorder = useColorModeValue('green.200', 'green.700');
  const greenSummaryText = useColorModeValue('green.700', 'green.300');

  return (
    <Box 
      bg={cardBg}
      p={{ base: 4, md: 6 }} 
      rounded="md" 
      shadow="md" 
      w="100%" 
      border="1px solid" 
      borderColor={borderColor}
    >
      <VStack gap={{ base: 4, md: 6 }} w="100%">
        {/* Progress Bar with markers */}
        <Box w="100%" position="relative">
          <Progress.Root 
            value={100} 
            size="xs" 
            colorScheme="green" 
            bg={progressBg}
            h="4px" 
            borderRadius="full" 
          />
          <HStack 
            position="absolute" 
            top="-12px" 
            left="0" 
            right="0" 
            justify="space-between" 
            w="100%"
            display={{ base: "none", sm: "flex" }}
          >
            <Circle size="8px" bg={green500} />
            <Circle size="8px" bg={green500} />
            <Circle size="8px" bg={green500} />
          </HStack>
        </Box>

        {/* Labels + Miles - Mobile Stacked Layout */}
        <VStack 
          w="100%" 
          gap={4} 
          display={{ base: "flex", md: "none" }}
        >
          <HStack w="100%" justify="space-between" align="flex-start">
            <AddressText label="Current" value={towOperatorLocation} />
            <VStack gap={0}>
              <Text fontSize="xs" color={labelColor}>
                Miles
              </Text>
              <Text fontWeight="bold" color={greenText}>
                {mile1}
              </Text>
            </VStack>
          </HStack>

          <HStack w="100%" justify="space-between" align="flex-start">
            <AddressText label="Pickup" value={pickup} />
            <VStack gap={0}>
              <Text fontSize="xs" color={labelColor}>
                Miles
              </Text>
              <Text fontWeight="bold" color={greenText}>
                {mile2}
              </Text>
            </VStack>
          </HStack>

          <HStack w="100%" justify="space-between" align="flex-start">
            <AddressText label="Destination" value={destination} />
            <VStack gap={0}>
              <Text fontSize="xs" color={labelColor}>
                Total
              </Text>
              <Text fontWeight="bold" color={greenText}>
                {totalMiles.toFixed(2)}
              </Text>
            </VStack>
          </HStack>
        </VStack>

        {/* Desktop Layout */}
        <HStack 
          w="100%" 
          justify="space-between" 
          align="flex-start"
          display={{ base: "none", md: "flex" }}
        >
          <AddressText label="Current" value={towOperatorLocation} />

          <VStack gap={0}>
            <Text fontSize="xs" color={labelColor}>
              Miles
            </Text>
            <Text fontWeight="bold" color={greenText}>
              {mile1}
            </Text>
          </VStack>

          <AddressText label="Pickup" value={pickup} />

          <VStack gap={0}>
            <Text fontSize="xs" color={labelColor}>
              Miles
            </Text>
            <Text fontWeight="bold" color={greenText}>
              {mile2}
            </Text>
          </VStack>

          <AddressText label="Destination" value={destination} />
        </HStack>

        {/* Total Miles Summary - Desktop Only */}
        <Box 
          mt={4} 
          px={4} 
          py={2} 
          borderRadius="md" 
          bg={greenBg}
          border="1px solid" 
          borderColor={greenBorder}
          w="fit-content"
          display={{ base: "none", md: "block" }}
        >
          <Text fontWeight="bold" color={greenSummaryText}>
            Total Miles: {totalMiles.toFixed(2)}
          </Text>
        </Box>
      </VStack>
    </Box>
  );
});
