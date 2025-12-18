'use client';

import {
  ArrowRight,
  Calendar,
  Car,
  Check,
  Clock,
  DollarSign,
  MapPin,
  Users,
} from 'lucide-react';
import {
  Badge,
  Box,
  Button,
  Center,
  Container,
  Flex,
  HStack,
  Heading,
  SimpleGrid,
  Spinner,
  Text,
  VStack,
} from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { CreateTripDTO, createTrip, ILocation, ITrip } from '@/app/_services/trips.service';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useRouter } from 'next/navigation';
import { useSelf } from '@/app/_hooks/useSelf';
import { useSocketContext } from '@/app/_context/SocketContext';
import Link from 'next/link';
import { toaster } from '@/components/ui/toaster';
import { formatPriceCompact, getCurrency } from '@/app/_utils/currency';

// Types
interface TripDraft extends Partial<CreateTripDTO> {
  userType?: 'driver' | 'passenger';
  createdAt?: string;
}

// Constants
const DRAFT_STORAGE_KEY = 'faisal_ride_trip_draft';

// Helper to get/clear draft from localStorage
const getDraft = (): TripDraft | null => {
  if (typeof window === 'undefined') return null;
  try {
    const stored = localStorage.getItem(DRAFT_STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

const clearDraft = () => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch (e) {
    console.error('Failed to clear draft:', e);
  }
};

export default function CompleteTripPage() {
  const router = useRouter();
  const { self, selfLoading: isAuthLoading } = useSelf();
  const { socket } = useSocketContext();
  
  const [draft, setDraft] = useState<TripDraft | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [createdTrip, setCreatedTrip] = useState<ITrip | null>(null);

  // Theme
  const bgColor = useColorModeValue('gray.50', 'gray.900');
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const mutedColor = useColorModeValue('gray.500', 'gray.400');
  const accentColor = useColorModeValue('teal.500', 'teal.400');
  const successBg = useColorModeValue('green.50', 'green.900');

  // Load draft on mount
  useEffect(() => {
    const storedDraft = getDraft();
    setDraft(storedDraft);
    
    // If no draft, redirect to schedule page
    if (!storedDraft) {
      router.push('/schedule-trip');
    }
  }, [router]);

  // Check auth status
  useEffect(() => {
    if (!isAuthLoading && !self?.id) {
      debugger
      // User not authenticated, redirect to signin
      router.push(`/auth/signin?redirectTo=${process.env.NEXT_PUBLIC_FRONTEND_URL}${encodeURIComponent('/complete-trip')}`);
    }
  }, [isAuthLoading, self, router]);

  // Submit trip
  const handleSubmit = async () => {
    if (!draft || !self?.id) return;

    // Only drivers can create trips
    if (draft.userType !== 'driver') {
      toaster.create({
        title: 'Feature Coming Soon',
        description: 'Passenger ride requests will be available soon. For now, please search for existing trips.',
        type: 'info',
      });
      clearDraft();
      router.push('/trips');
      return;
    }

    setLoading(true);
    try {
      const tripData: CreateTripDTO = {
        origin: draft.origin as ILocation,
        destination: draft.destination as ILocation,
        departureDate: draft.departureDate!,
        departureTime: draft.departureTime!,
        totalSeats: draft.totalSeats || 3,
        pricePerSeat: draft.pricePerSeat || 0,
        currency: draft.currency || getCurrency(),
        smokingAllowed: draft.smokingAllowed || false,
        petsAllowed: draft.petsAllowed || false,
        musicAllowed: draft.musicAllowed !== false,
        luggageSpace: draft.luggageSpace !== false,
        description: draft.description,
      };

      const newTrip = await createTrip(tripData);
      setCreatedTrip(newTrip);
      setSubmitted(true);
      
      // Emit socket event for real-time update
      if (socket && socket.connected) {
        socket.emit('tripEvent', {
          eventType: 'tripCreated',
          trip: newTrip,
          userId: self.id,
        });
      }

      // Clear the draft
      clearDraft();

      toaster.create({
        title: 'Trip Published!',
        description: 'Your trip is now live and visible to other travelers.',
        type: 'success',
      });
    } catch (error: any) {
      console.error('Failed to create trip:', error);
      toaster.create({
        title: 'Failed to publish trip',
        description: error.message || 'Please try again later',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  // Loading state
  if (isAuthLoading || !draft) {
    return (
      <Box minH="100vh" bg={bgColor}>
        <Container maxW="4xl" py={20}>
          <Center>
            <VStack gap={4}>
              <Spinner size="xl" color={accentColor} />
              <Text color={mutedColor}>Loading your trip...</Text>
            </VStack>
          </Center>
        </Container>
      </Box>
    );
  }

  // Success state
  if (submitted && createdTrip) {
    return (
      <Box minH="100vh" bg={bgColor}>
        <Container maxW="4xl" py={20}>
          <VStack gap={8}>
            <Center
              w={24}
              h={24}
              borderRadius="full"
              bg={successBg}
              color="green.500"
            >
              <Check size={48} />
            </Center>
            
            <VStack gap={2} textAlign="center">
              <Heading size="xl" color="green.500">Trip Published!</Heading>
              <Text color={mutedColor} fontSize="lg">
                Your trip is now live and visible to other travelers.
              </Text>
            </VStack>

            <Box
              p={6}
              borderRadius="xl"
              bg={cardBg}
              borderWidth="1px"
              borderColor={borderColor}
              w="full"
              maxW="500px"
            >
              <VStack align="stretch" gap={4}>
                <HStack>
                  <MapPin size={20} color="teal" />
                  <VStack align="start" gap={0}>
                    <Text fontSize="sm" color={mutedColor}>From</Text>
                    <Text fontWeight="500">{createdTrip.origin.address}</Text>
                  </VStack>
                </HStack>
                <HStack>
                  <MapPin size={20} color="red" />
                  <VStack align="start" gap={0}>
                    <Text fontSize="sm" color={mutedColor}>To</Text>
                    <Text fontWeight="500">{createdTrip.destination.address}</Text>
                  </VStack>
                </HStack>
                <SimpleGrid columns={2} gap={4}>
                  <HStack>
                    <Calendar size={16} />
                    <Text>{createdTrip.departureDate}</Text>
                  </HStack>
                  <HStack>
                    <Clock size={16} />
                    <Text>{createdTrip.departureTime}</Text>
                  </HStack>
                </SimpleGrid>
              </VStack>
            </Box>

            <Flex gap={4}>
              <Link href={`/trips/${createdTrip.id}`}>
                <Button colorPalette="teal" size="lg">
                  View Your Trip
                </Button>
              </Link>
              <Link href="/">
                <Button variant="outline" size="lg">
                  Back to Home
                </Button>
              </Link>
            </Flex>
          </VStack>
        </Container>
      </Box>
    );
  }

  return (
    <Box minH="100vh" bg={bgColor}>
      <Container maxW="4xl" py={{ base: 8, md: 16 }}>
        <VStack gap={8}>
          {/* Header */}
          <VStack gap={2} textAlign="center">
            <Center
              w={16}
              h={16}
              borderRadius="full"
              bg="teal.500"
              color="white"
              mb={2}
            >
              <Car size={32} />
            </Center>
            <Heading size="xl">Complete Your Trip</Heading>
            <Text color={mutedColor} fontSize="lg">
              You&apos;re signed in as <strong>{self?.email}</strong>
            </Text>
          </VStack>

          {/* Trip Summary */}
          <Box
            p={6}
            borderRadius="2xl"
            bg={cardBg}
            borderWidth="1px"
            borderColor={borderColor}
            w="full"
            maxW="600px"
          >
            <VStack align="stretch" gap={5}>
              <Heading size="md">Trip Summary</Heading>

              {/* Route */}
              <Box>
                <Text fontSize="sm" color={mutedColor} mb={3}>Route</Text>
                <VStack align="stretch" gap={2}>
                  <HStack>
                    <Center w={8} h={8} borderRadius="full" bg="green.500" color="white" fontWeight="bold" fontSize="sm">A</Center>
                    <Text fontWeight="500" flex={1}>{draft.origin?.address}</Text>
                  </HStack>
                  <Box pl={4} borderLeft="2px dashed" borderColor="gray.300" ml="12px" py={2}>
                    <ArrowRight size={16} color="gray" />
                  </Box>
                  <HStack>
                    <Center w={8} h={8} borderRadius="full" bg="red.500" color="white" fontWeight="bold" fontSize="sm">B</Center>
                    <Text fontWeight="500" flex={1}>{draft.destination?.address}</Text>
                  </HStack>
                </VStack>
              </Box>

              {/* User Type */}
              <HStack justify="space-between">
                <Text color={mutedColor}>Role</Text>
                <Badge colorPalette={draft.userType === 'driver' ? 'green' : 'blue'} fontSize="md" px={3} py={1}>
                  {draft.userType === 'driver' ? '🚗 Driver' : '👤 Passenger'}
                </Badge>
              </HStack>

              {/* Date & Time */}
              <SimpleGrid columns={2} gap={4}>
                <HStack>
                  <Calendar size={18} color="teal" />
                  <VStack align="start" gap={0}>
                    <Text fontSize="xs" color={mutedColor}>Date</Text>
                    <Text fontWeight="500">{draft.departureDate}</Text>
                  </VStack>
                </HStack>
                <HStack>
                  <Clock size={18} color="teal" />
                  <VStack align="start" gap={0}>
                    <Text fontSize="xs" color={mutedColor}>Time</Text>
                    <Text fontWeight="500">{draft.departureTime}</Text>
                  </VStack>
                </HStack>
              </SimpleGrid>

              {draft.userType === 'driver' && (
                <SimpleGrid columns={2} gap={4}>
                  <HStack>
                    <Users size={18} color="teal" />
                    <VStack align="start" gap={0}>
                      <Text fontSize="xs" color={mutedColor}>Seats</Text>
                      <Text fontWeight="500">{draft.totalSeats} available</Text>
                    </VStack>
                  </HStack>
                  <HStack>
                    <DollarSign size={18} color="teal" />
                    <VStack align="start" gap={0}>
                      <Text fontSize="xs" color={mutedColor}>Price</Text>
                      <Text fontWeight="500" color={accentColor}>{formatPriceCompact(draft.pricePerSeat, draft.currency)}/seat</Text>
                    </VStack>
                  </HStack>
                </SimpleGrid>
              )}

              {/* Preferences */}
              {draft.userType === 'driver' && (
                <Box>
                  <Text fontSize="sm" color={mutedColor} mb={2}>Preferences</Text>
                  <Flex gap={2} flexWrap="wrap">
                    {draft.musicAllowed && <Badge colorPalette="teal">🎵 Music</Badge>}
                    {draft.petsAllowed && <Badge colorPalette="teal">🐾 Pets OK</Badge>}
                    {draft.smokingAllowed && <Badge colorPalette="orange">🚬 Smoking OK</Badge>}
                    {draft.luggageSpace && <Badge colorPalette="teal">🧳 Luggage</Badge>}
                  </Flex>
                </Box>
              )}

              {draft.description && (
                <Box>
                  <Text fontSize="sm" color={mutedColor} mb={1}>Notes</Text>
                  <Text>{draft.description}</Text>
                </Box>
              )}
            </VStack>
          </Box>

          {/* Actions */}
          <Flex gap={4} flexWrap="wrap" justify="center">
            <Button
              colorPalette="teal"
              size="lg"
              onClick={handleSubmit}
              loading={loading}
              loadingText="Publishing..."
              px={8}
            >
              <Check size={18} />
              <Text ml={2}>Publish Trip</Text>
            </Button>
            <Link href="/schedule-trip">
              <Button variant="outline" size="lg">
                Edit Details
              </Button>
            </Link>
          </Flex>

          <Text fontSize="sm" color={mutedColor} textAlign="center" maxW="400px">
            Once published, your trip will be visible to all users and they can request to join.
          </Text>
        </VStack>
      </Container>
    </Box>
  );
}

