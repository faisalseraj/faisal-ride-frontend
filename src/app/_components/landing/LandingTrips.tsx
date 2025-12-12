'use client';

import { ArrowRight, Calendar, Clock, DollarSign, MapPin, Users } from 'lucide-react';
import { Badge, Box, Button, Card, CardBody, CardHeader, Center, Flex, HStack, Heading, Icon, SimpleGrid, Spinner, Text, VStack } from '@chakra-ui/react';
import { ITrip, searchTrips } from '@/app/_services/trips.service';
import { useEffect, useState } from 'react';

import Link from 'next/link';
import { format } from 'date-fns';
import { useColorModeValue } from '@chakra-ui/react';

export function LandingTrips() {
  const [trips, setTrips] = useState<ITrip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const bgColor = useColorModeValue('gray.50', 'gray.900');
  const cardBg = useColorModeValue('white', 'gray.800');
  const accentColor = useColorModeValue('secondary.500', 'secondary.400');
  const textColor = useColorModeValue('gray.600', 'gray.300');
  const headingColor = useColorModeValue('gray.800', 'white');

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        setLoading(true);
        // Fetch upcoming trips (next 7 days)
        const today = new Date();
        const nextWeek = new Date(today);
        nextWeek.setDate(today.getDate() + 7);
        
        const tripsData = await searchTrips({
          departureDateFrom: today.toISOString(),
          departureDateTo: nextWeek.toISOString(),
          limit: 6,
          sortBy: 'departureDate',
          sortOrder: 'asc',
        }, true); // Public access for landing page
        setTrips(tripsData || []);
        setError(null);
      } catch (err: any) {
        console.error('Error fetching trips:', err);
        setError(err.message || 'Failed to load trips');
        setTrips([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTrips();
  }, []);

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
        <VStack spacing={6} mb={12} textAlign="center">
          <Heading
            as="h2"
            size="2xl"
            color={headingColor}
            fontWeight="bold"
          >
            Upcoming Rides
          </Heading>
          <Text fontSize="lg" color={textColor} maxW="2xl">
            Browse available carpooling trips and find your perfect ride. Join fellow travelers on their journey.
          </Text>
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
            <VStack spacing={4}>
              <Text color={textColor} fontSize="lg">
                No upcoming trips available at the moment.
              </Text>
              <Text color={textColor}>
                Be the first to schedule a trip!
              </Text>
            </VStack>
          </Center>
        ) : (
          <>
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6} mb={8}>
              {trips.map((trip) => (
                <Card
                  key={trip._id}
                  bg={cardBg}
                  borderRadius="lg"
                  boxShadow="md"
                  _hover={{ boxShadow: 'xl', transform: 'translateY(-2px)' }}
                  transition="all 0.3s"
                >
                  <CardHeader>
                    <Flex justify="space-between" align="start" mb={2}>
                      <VStack align="start" spacing={1}>
                        <HStack>
                          <Badge
                            colorScheme={
                              trip.status === 'scheduled'
                                ? 'green'
                                : trip.status === 'active'
                                ? 'blue'
                                : 'gray'
                            }
                          >
                            {trip.status}
                          </Badge>
                          {trip.availableSeats > 0 && (
                            <Badge colorScheme="teal">
                              {trip.availableSeats} seat{trip.availableSeats !== 1 ? 's' : ''} available
                            </Badge>
                          )}
                        </HStack>
                        <Text fontSize="sm" color={textColor}>
                          by {getDriverName(trip)}
                        </Text>
                      </VStack>
                    </Flex>
                  </CardHeader>
                  <CardBody pt={0}>
                    <VStack align="stretch" spacing={4}>
                      {/* Route */}
                      <VStack align="stretch" spacing={2}>
                        <HStack>
                          <Icon as={MapPin} color={accentColor} boxSize={4} />
                          <Text fontSize="sm" fontWeight="medium" color={headingColor} isTruncated>
                            {trip.origin.address}
                          </Text>
                        </HStack>
                        <Box pl={6} borderLeft="2px solid" borderColor="gray.200">
                          <HStack>
                            <Icon as={ArrowRight} color={textColor} boxSize={4} />
                            <Text fontSize="sm" fontWeight="medium" color={headingColor} isTruncated>
                              {trip.destination.address}
                            </Text>
                          </HStack>
                        </Box>
                      </VStack>

                      {/* Date & Time */}
                      <HStack spacing={4} flexWrap="wrap">
                        <HStack>
                          <Icon as={Calendar} color={accentColor} boxSize={4} />
                          <Text fontSize="sm" color={textColor}>
                            {formatDate(trip.departureDate)}
                          </Text>
                        </HStack>
                        <HStack>
                          <Icon as={Clock} color={accentColor} boxSize={4} />
                          <Text fontSize="sm" color={textColor}>
                            {formatTime(trip.departureTime)}
                          </Text>
                        </HStack>
                      </HStack>

                      {/* Seats & Price */}
                      <HStack justify="space-between" pt={2} borderTop="1px solid" borderColor="gray.200">
                        <HStack>
                          <Icon as={Users} color={accentColor} boxSize={4} />
                          <Text fontSize="sm" color={textColor}>
                            {trip.totalSeats} seats
                          </Text>
                        </HStack>
                        <HStack>
                          <Icon as={DollarSign} color={accentColor} boxSize={4} />
                          <Text fontSize="lg" fontWeight="bold" color={accentColor}>
                            ${trip.pricePerSeat}
                          </Text>
                          <Text fontSize="sm" color={textColor}>
                            /seat
                          </Text>
                        </HStack>
                      </HStack>

                      {/* View Details Button */}
                      <Button
                        as={Link}
                        href={trip._id ? `/trips/${trip._id}` : '/auth/signin'}
                        colorScheme="secondary"
                        size="sm"
                        width="full"
                        mt={2}
                      >
                        {trip._id ? 'View Details' : 'Sign In to View'}
                      </Button>
                    </VStack>
                  </CardBody>
                </Card>
              ))}
            </SimpleGrid>

            {/* View All Trips Button */}
            <Center>
              <Button
                as={Link}
                href="/auth/signin"
                size="lg"
                colorScheme="secondary"
                variant="outline"
              >
                Sign In to View All Trips
              </Button>
            </Center>
          </>
        )}
      </Box>
    </Box>
  );
}
