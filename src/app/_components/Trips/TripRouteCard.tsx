'use client';

import { Box, Flex, HStack, Text, Badge } from '@chakra-ui/react';
import { Button } from '@/components/ui/button';
import { Share2, Heart } from 'lucide-react';
import { ITrip } from '../../_services/trips.service';
import { GradientCard } from '../Shared/GradientCard';
import { StatusBadge } from '../Shared/StatusBadge';

interface TripRouteCardProps {
  trip: ITrip;
  onShare?: () => void;
  onFavorite?: () => void;
}

export const TripRouteCard = ({ trip, onShare, onFavorite }: TripRouteCardProps) => {
  return (
    <GradientCard gradient="teal" variant="subtle">
      {/* Decorative gradient overlay */}
      <Box
        position="absolute"
        top={0}
        right={0}
        w="200px"
        h="200px"
        bg="radial-gradient(circle, rgba(20, 184, 166, 0.1) 0%, transparent 70%)"
        borderRadius="full"
        transform="translate(30%, -30%)"
        pointerEvents="none"
      />
      
      <Flex justify="space-between" align="flex-start" mb={4} position="relative" zIndex={1}>
        <StatusBadge status={trip.status as any} />
        <HStack gap={2}>
          <Button 
            size="sm" 
            variant="ghost" 
            colorPalette="teal" 
            onClick={onShare}
            p={2}
            minW="auto"
          >
            <Share2 size={16} />
          </Button>
          <Button 
            size="sm" 
            variant="ghost" 
            colorPalette="red" 
            onClick={onFavorite}
            p={2}
            minW="auto"
          >
            <Heart size={16} />
          </Button>
        </HStack>
      </Flex>

      {/* Route Visualization */}
      <Box mb={6} position="relative" zIndex={1}>
        <Flex align="center" gap={4} mb={4} p={3} borderRadius="xl" bg="whiteAlpha.600" backdropFilter="blur(10px)" _dark={{ bg: 'gray.700' }}>
          <Box 
            w="16px" 
            h="16px" 
            borderRadius="full" 
            bgGradient="linear(to-br, green.400, green.600)"
            boxShadow="0 2px 8px rgba(34, 197, 94, 0.4)"
            border="2px solid white"
          />
          <Box flex={1}>
            <Text fontWeight="700" fontSize="lg" color="green.700" _dark={{ color: 'green.300' }}>
              {trip.origin.city || 'Origin'}
            </Text>
            <Text fontSize="sm" color="gray.600" _dark={{ color: 'gray.400' }} fontWeight="500">
              {trip.origin.address}
            </Text>
          </Box>
        </Flex>

        <Box 
          ml="18px" 
          borderLeft="4px dashed" 
          borderColor="teal.300"
          _dark={{ borderColor: 'teal.600' }}
          h="56px"
          my={1}
          position="relative"
        >
          <Box
            position="absolute"
            left="-8px"
            top="50%"
            transform="translateY(-50%)"
            w="12px"
            h="12px"
            borderRadius="full"
            bg="teal.400"
            boxShadow="0 0 0 4px white"
            _dark={{ boxShadow: '0 0 0 4px var(--chakra-colors-gray-800)' }}
          />
        </Box>

        <Flex align="center" gap={4} p={3} borderRadius="xl" bg="whiteAlpha.600" backdropFilter="blur(10px)" _dark={{ bg: 'gray.700' }}>
          <Box 
            w="16px" 
            h="16px" 
            borderRadius="full" 
            bgGradient="linear(to-br, red.400, red.600)"
            boxShadow="0 2px 8px rgba(239, 68, 68, 0.4)"
            border="2px solid white"
          />
          <Box flex={1}>
            <Text fontWeight="700" fontSize="lg" color="red.700" _dark={{ color: 'red.300' }}>
              {trip.destination.city || 'Destination'}
            </Text>
            <Text fontSize="sm" color="gray.600" _dark={{ color: 'gray.400' }} fontWeight="500">
              {trip.destination.address}
            </Text>
          </Box>
        </Flex>
      </Box>
    </GradientCard>
  );
};

