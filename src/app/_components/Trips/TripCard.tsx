'use client';

import {
  Avatar,
  Badge,
  Box,
  Flex,
  HStack,
  IconButton,
  Text,
  VStack,
} from '@chakra-ui/react';
import {
  Calendar,
  Car,
  ChevronRight,
  Cigarette,
  Clock,
  Dog,
  DollarSign,
  MapPin,
  MessageCircle,
  Music,
  Users,
} from 'lucide-react';

import { ITrip } from '@/app/_services/trips.service';
import Link from 'next/link';
import { format } from 'date-fns';
import { useColorModeValue } from '@/components/ui/color-mode';
import { formatPriceCompact, getCurrency } from '@/app/_utils/currency';

interface TripCardProps {
  trip: ITrip;
  showActions?: boolean;
  isMyTrip?: boolean;
  onBook?: () => void;
  onEdit?: () => void;
  onCancel?: () => void;
}

const statusColorMap: Record<string, { bg: string; color: string }> = {
  scheduled: { bg: 'blue.100', color: 'blue.800' },
  active: { bg: 'green.100', color: 'green.800' },
  completed: { bg: 'gray.100', color: 'gray.800' },
  cancelled: { bg: 'red.100', color: 'red.800' },
  full: { bg: 'orange.100', color: 'orange.800' },
};

export function TripCard({ trip, showActions = true, isMyTrip = false }: TripCardProps) {
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const mutedColor = useColorModeValue('gray.600', 'gray.400');
  const hoverBg = useColorModeValue('gray.50', 'gray.750');

  // Get driver info
  const driver = typeof trip.driverId === 'object' ? trip.driverId : null;
  const driverName = driver ? `${driver.firstName} ${driver.lastName || ''}`.trim() : 'Unknown Driver';
  const driverImage = driver?.image;
  const driverRating = driver?.avgRating;

  // Format date and time
  const departureDate = new Date(trip.departureDate);
  const formattedDate = format(departureDate, 'EEE, MMM d');
  const formattedTime = trip.departureTime;

  // Status colors
  const statusColors = statusColorMap[trip.status] || statusColorMap.scheduled;

  return (
    <Link href={`/trips/${trip.id}`} style={{ textDecoration: 'none' }}>
      <Box
        bg={cardBg}
        borderRadius="xl"
        borderWidth="1px"
        borderColor={borderColor}
        p={4}
        transition="all 0.2s"
        _hover={{ shadow: 'md', bg: hoverBg, transform: 'translateY(-2px)' }}
        cursor="pointer"
      >
        {/* Header - Driver Info & Status */}
        <Flex justify="space-between" align="flex-start" mb={4}>
          <Flex align="center" gap={3}>
            <Avatar.Root size="md">
              <Avatar.Image src={driverImage} />
              <Avatar.Fallback>{driverName.charAt(0)}</Avatar.Fallback>
            </Avatar.Root>
            <Box>
              <Text fontWeight="600" fontSize="sm">
                {driverName}
              </Text>
              {driverRating && (
                <Text fontSize="xs" color={mutedColor}>
                  ⭐ {driverRating.toFixed(1)} rating
                </Text>
              )}
            </Box>
          </Flex>
          <Badge
            px={2}
            py={1}
            borderRadius="full"
            fontSize="xs"
            bg={statusColors.bg}
            color={statusColors.color}
          >
            {trip.status.charAt(0).toUpperCase() + trip.status.slice(1)}
          </Badge>
        </Flex>

        {/* Route */}
        <Box mb={4}>
          <Flex align="center" gap={2} mb={2}>
            <Box w="8px" h="8px" borderRadius="full" bg="green.500" />
            <Text fontSize="sm" fontWeight="500" flex={1} >
              {trip.origin.city || trip.origin.address}
            </Text>
          </Flex>
          <Box ml="3px" borderLeft="2px dashed" borderColor={mutedColor} h="16px" />
          <Flex align="center" gap={2}>
            <Box w="8px" h="8px" borderRadius="full" bg="red.500" />
            <Text fontSize="sm" fontWeight="500" flex={1} >
              {trip.destination.city || trip.destination.address}
            </Text>
          </Flex>
        </Box>

        {/* Details Row */}
        <Flex wrap="wrap" gap={3} mb={4}>
          <HStack gap={1}>
            <Calendar size={14} color={mutedColor} />
            <Text fontSize="xs" color={mutedColor}>
              {formattedDate}
            </Text>
          </HStack>
          <HStack gap={1}>
            <Clock size={14} color={mutedColor} />
            <Text fontSize="xs" color={mutedColor}>
              {formattedTime}
            </Text>
          </HStack>
          <HStack gap={1}>
            <Users size={14} color={mutedColor} />
            <Text fontSize="xs" color={mutedColor}>
              {trip.availableSeats} seats left
            </Text>
          </HStack>
          {trip.routeDistance && (
            <HStack gap={1}>
              <MapPin size={14} color={mutedColor} />
              <Text fontSize="xs" color={mutedColor}>
                {trip.routeDistance.toFixed(0)} km
              </Text>
            </HStack>
          )}
        </Flex>

        {/* Preferences Icons */}
        <Flex gap={2} mb={4}>
          {trip.smokingAllowed && (
            <Box title="Smoking allowed" opacity={0.6}>
              <Cigarette size={16} />
            </Box>
          )}
          {trip.petsAllowed && (
            <Box title="Pets allowed" opacity={0.6}>
              <Dog size={16} />
            </Box>
          )}
          {trip.musicAllowed && (
            <Box title="Music allowed" opacity={0.6}>
              <Music size={16} />
            </Box>
          )}
          {trip.chatPreference && (
            <Box title={`Chat: ${trip.chatPreference}`} opacity={0.6}>
              <MessageCircle size={16} />
            </Box>
          )}
          {trip.luggageSpace && (
            <Box title="Luggage space available" opacity={0.6}>
              <Car size={16} />
            </Box>
          )}
        </Flex>

        {/* Footer - Price & Action */}
        <Flex justify="space-between" align="center">
          <Box>
            <Text fontSize="xl" fontWeight="700" color="teal.500">
              {formatPriceCompact(trip.pricePerSeat, trip.currency)}
            </Text>
            <Text fontSize="xs" color={mutedColor}>
              per seat
            </Text>
          </Box>
          {showActions && (
            <IconButton
              aria-label="View trip"
              size="sm"
              variant="ghost"
              color="teal.500"
            >
              <ChevronRight />
            </IconButton>
          )}
        </Flex>
      </Box>
    </Link>
  );
}

export default TripCard;

