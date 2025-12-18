'use client';

import {
  Badge,
  Box,
  Button,
  Flex,
  Grid,
  HStack,
  Heading,
  Spinner,
  Text,
  VStack,
} from '@chakra-ui/react';
import { Calendar, Search, Ticket } from 'lucide-react';

import CustomTabs from '@/components/ui/tabs';
import { ITrip } from '../_services/trips.service';
import Link from 'next/link';
import { TripCard } from '../_components/Trips';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useMyBookings } from '../_hooks/useTripsQueries';
import { useTripSocket } from '../_hooks/useTripSocket';

export default function MyBookingsPage() {
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const mutedColor = useColorModeValue('gray.600', 'gray.400');
  const emptyStateBg = useColorModeValue('gray.100', 'gray.700');

  const { data: bookings, isLoading, error } = useMyBookings();

  // Socket integration for real-time booking updates
  useTripSocket();

  // Categorize bookings
  const upcomingBookings = bookings?.filter((t: ITrip) => t.status === 'scheduled' || t.status === 'active') || [];
  const completedBookings = bookings?.filter((t: ITrip) => t.status === 'completed') || [];
  const cancelledBookings = bookings?.filter((t: ITrip) => t.status === 'cancelled') || [];

  const renderBookings = (bookingList: ITrip[], emptyMessage: string) => {
    if (bookingList.length === 0) {
      return (
        <Box
          bg={cardBg}
          borderRadius="xl"
          borderWidth="1px"
          borderColor={borderColor}
          p={10}
          textAlign="center"
        >
          <VStack gap={4}>
            <Box p={4} borderRadius="full" bg={emptyStateBg}>
              <Calendar size={32} color={mutedColor} />
            </Box>
            <Text color={mutedColor}>{emptyMessage}</Text>
          </VStack>
        </Box>
      );
    }

    return (
      <Grid
        templateColumns={{
          base: '1fr',
          md: 'repeat(2, 1fr)',
          lg: 'repeat(3, 1fr)',
        }}
        gap={4}
      >
        {bookingList.map((trip) => (
          <TripCard key={trip.id} trip={trip} />
        ))} 
      </Grid>
    );
  };

  return (
    <Box maxW="1400px" mx="auto">
      {/* Header */}
      <Flex justify="space-between" align="center" mb={6} wrap="wrap" gap={4}>
        <Box>
          <Heading size="lg" mb={1}>
            My Bookings
          </Heading>
          <Text color={mutedColor}>
            Trips you've booked as a passenger
          </Text>
        </Box>
        <Link href="/trips">
          <Button colorPalette="teal">
            <Search size={18} />
            Find a Ride
          </Button>
        </Link>
      </Flex>

      {isLoading ? (
        <Flex justify="center" align="center" py={20}>
          <Spinner size="xl" color="teal.500" />
        </Flex>
      ) : error ? (
        <Box
          bg={cardBg}
          borderRadius="xl"
          borderWidth="1px"
          borderColor={borderColor}
          p={10}
          textAlign="center"
        >
          <Text color="red.500">Failed to load your bookings. Please try again.</Text>
        </Box>
      ) : !bookings || bookings.length === 0 ? (
        <Box
          bg={cardBg}
          borderRadius="xl"
          borderWidth="1px"
          borderColor={borderColor}
          p={10}
          textAlign="center"
        >
          <VStack gap={4}>
            <Box p={4} borderRadius="full" bg={emptyStateBg}>
              <Ticket size={48} color={mutedColor} />
            </Box>
            <Heading size="md">No bookings yet</Heading>
            <Text color={mutedColor} maxW="400px">
              You haven't booked any trips yet. Find a ride and save on your commute!
            </Text>
            <Link href="/trips">
              <Button colorPalette="teal">
                <Search size={16} />
                Find a Ride
              </Button>
            </Link>
          </VStack>
        </Box>
      ) : (
        <CustomTabs
          variant="enclosed"
          items={[
            {
              title: (
                <HStack gap={2}>
                  <Text>Upcoming</Text>
                  {upcomingBookings.length > 0 && (
                    <Badge colorPalette="teal" borderRadius="full">
                      {upcomingBookings.length}
                    </Badge>
                  )}
                </HStack>
              ),
              value: 'upcoming',
              content: renderBookings(upcomingBookings, "No upcoming trips. Find a ride to book!"),
            },
            {
              title: (
                <HStack gap={2}>
                  <Text>Completed</Text>
                  {completedBookings.length > 0 && (
                    <Badge colorPalette="gray" borderRadius="full">
                      {completedBookings.length}
                    </Badge>
                  )}
                </HStack>
              ),
              value: 'completed',
              content: renderBookings(completedBookings, "No completed trips yet."),
            },
            {
              title: (
                <HStack gap={2}>
                  <Text>Cancelled</Text>
                  {cancelledBookings.length > 0 && (
                    <Badge colorPalette="red" borderRadius="full">
                      {cancelledBookings.length}
                    </Badge>
                  )}
                </HStack>
              ),
              value: 'cancelled',
              content: renderBookings(cancelledBookings, "No cancelled bookings."),
            },
          ]}
        />
      )}
    </Box>
  );
}

