'use client';

import { ArrowRight, Calendar, Clock, MapPin, Plus, Users } from 'lucide-react';
import {
  Badge,
  Box,
  Button,
  Center,
  Flex,
  HStack,
  Heading,
  SimpleGrid,
  Spinner,
  Text,
  VStack,
  Grid,
} from '@chakra-ui/react';
import { ITrip, searchTrips } from '@/app/_services/trips.service';
import { useCallback, useEffect, useState } from 'react';

import Link from 'next/link';
import { format } from 'date-fns';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useSocketContext } from '@/app/_context/SocketContext';
import { TripCard } from '../Trips/TripCard';

export function LandingTrips() {
  const [trips, setTrips] = useState<ITrip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { socket } = useSocketContext();

  const bgColor = useColorModeValue('gray.50', 'gray.900');
  const cardBg = useColorModeValue('white', 'gray.800');
  const accentColor = useColorModeValue('secondary.500', 'secondary.400');
  const textColor = useColorModeValue('gray.600', 'gray.300');
  const headingColor = useColorModeValue('gray.800', 'white');
  const ctaBg = useColorModeValue('teal.500', 'teal.600');

  const fetchTrips = useCallback(async () => {
    try {
      setLoading(true);
      // Fetch upcoming trips (next 7 days), sorted by createdAt desc to show newest first
      const today = new Date();
      const nextWeek = new Date(today);
      nextWeek.setDate(today.getDate() + 7);

      const tripsData = await searchTrips(
        {
          departureDateFrom: today.toISOString(),
          departureDateTo: nextWeek.toISOString(),
          limit: 6,
          sortBy: 'createdAt',
          sortOrder: 'desc',
        },
        true
      ); // Public access for landing page
      setTrips(tripsData || []);
      setError(null);
    } catch (err: any) {
      console.error('Error fetching trips:', err);
      setError(err.message || 'Failed to load trips');
      setTrips([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  // Socket listener for real-time trip updates
  useEffect(() => {
    if (!socket) return;

    const handleTripCreated = (data: { trip: ITrip }) => {
      console.log('🚗 New trip created:', data.trip);
      // Add the new trip to the beginning of the list
      setTrips((prev) => {
        // Avoid duplicates
        const exists = prev.some((t) => t.id === data.trip.id);
        if (exists) return prev;
        // Add to beginning and limit to 6
        return [data.trip, ...prev].slice(0, 6);
      });
    };

    const handleTripUpdated = (data: { trip: ITrip }) => {
      console.log('🚗 Trip updated:', data.trip);
      setTrips((prev) => prev.map((t) => (t.id === data.trip.id ? data.trip : t)));
    };

    const handleTripDeleted = (data: { tripId: string }) => {
      console.log('🚗 Trip deleted:', data.tripId);
      setTrips((prev) => prev.filter((t) => t.id !== data.tripId));
    };

    socket.on('tripCreated', handleTripCreated);
    socket.on('tripUpdated', handleTripUpdated);
    socket.on('tripDeleted', handleTripDeleted);

    return () => {
      socket.off('tripCreated', handleTripCreated);
      socket.off('tripUpdated', handleTripUpdated);
      socket.off('tripDeleted', handleTripDeleted);
    };
  }, [socket]);

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return format(date, 'MMM d, yyyy');
    } catch {
      return dateString;
    }
  };

  const formatTime = (timeString: string) => {
    try {
      // Assuming timeString is in HH:mm format
      const [hours, minutes] = timeString.split(':');
      const hour = parseInt(hours, 10);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour % 12 || 12;
      return `${displayHour}:${minutes} ${ampm}`;
    } catch {
      return timeString;
    }
  };

  const getDriverName = (trip: ITrip) => {
    if (typeof trip.driverId === 'object' && trip.driverId) {
      return `${trip.driverId.firstName} ${trip.driverId.lastName || ''}`.trim();
    }
    return 'Driver';
  };

  return (
    <Box as="section" py={20} bg={bgColor} id="trips">
      <Box maxW="7xl" mx="auto" px={{ base: 4, md: 8 }}>
        <VStack gap={6} mb={12} textAlign="center">
          <Heading as="h2" size="2xl" color={headingColor} fontWeight="bold">
            Upcoming Rides
          </Heading>
          <Text fontSize="lg" color={textColor} maxW="2xl">
            Browse available carpooling trips and find your perfect ride. Join fellow travelers on their journey.
          </Text>

          {/* Schedule Trip CTA */}
          <Link href="/schedule-trip">
            <Button
              size="lg"
              bg={ctaBg}
              color="white"
              px={8}
              py={6}
              fontSize="lg"
              fontWeight="bold"
              borderRadius="full"
              boxShadow="lg"
              _hover={{
                transform: 'translateY(-2px)',
                boxShadow: 'xl',
                bg: 'teal.600',
              }}
              transition="all 0.2s"
            >
              <Plus size={20} />
              <Text ml={2}>Schedule Your Trip</Text>
            </Button>
          </Link>
        </VStack>

        {loading ? (
          <Center py={12}>
            <Spinner size="xl" color={accentColor} />
          </Center>
        ) : error ? (
          <Center py={12}>
            <Text color="red.500">{error}</Text>
          </Center>
        ) : trips.length === 0 ? (
          <Center py={12}>
            <VStack gap={6}>
              <Box p={8} borderRadius="2xl" bg={cardBg} textAlign="center" maxW="400px">
                <Text fontSize="4xl" mb={4}>
                  🚗
                </Text>
                <Text color={headingColor} fontSize="lg" fontWeight="600" mb={2}>
                  No upcoming trips available
                </Text>
                <Text color={textColor} mb={6}>
                  Be the first to schedule a trip and find travel companions!
                </Text>
                <Link href="/schedule-trip">
                  <Button colorPalette="teal" size="lg">
                    <Plus size={18} />
                    <Text ml={2}>Schedule Your Trip</Text>
                  </Button>
                </Link>
              </Box>
            </VStack>
          </Center>
        ) : (
          <>
            <Grid
              templateColumns={{
                base: '1fr',
                md: 'repeat(2, 1fr)',
                lg: 'repeat(3, 1fr)',
              }}
              gap={4}
            >
              {trips.map((trip) => (
                <TripCard key={trip.id} trip={trip} />
              ))}
            </Grid>

            {/* View All Trips Button */}
            <Center>
              <Flex gap={4} flexWrap="wrap" justify="center">
                <Link href="/auth/signin">
                  <Button size="lg" colorPalette="teal" variant="outline">
                    Sign In to View All Trips
                  </Button>
                </Link>
                <Link href="/schedule-trip">
                  <Button size="lg" colorPalette="teal">
                    <Plus size={18} />
                    <Text ml={2}>Offer a Ride</Text>
                  </Button>
                </Link>
              </Flex>
            </Center>
          </>
        )}
      </Box>
    </Box>
  );
}
