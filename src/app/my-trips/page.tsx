'use client';

import { Badge, Box, Flex, Grid, HStack, Heading, Spinner, Text, VStack } from '@chakra-ui/react';
import { Button } from '@/components/ui/button';
import { Calendar, Car, FileText, Plus } from 'lucide-react';
import { TripDraft, getDraftTrip } from '../_utils/processDraftTrips';
import { useEffect, useState } from 'react';

import CustomTabs from '@/components/ui/tabs';
import { DraftTripCard } from '../_components/Trips/DraftTripCard';
import { ITrip } from '../_services/trips.service';
import Link from 'next/link';
import { TripCard } from '../_components/Trips';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useMyTrips } from '../_hooks/useTripsQueries';
import { useTripSocket } from '../_hooks/useTripSocket';

export default function MyTripsPage() {
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const mutedColor = useColorModeValue('gray.600', 'gray.400');
  const emptyStateBg = useColorModeValue('gray.100', 'gray.700');

  const { data: trips, isLoading, error } = useMyTrips();
  const [draftTrip, setDraftTrip] = useState<TripDraft | null>(null);

  // Socket integration for real-time trip updates
  useTripSocket();

  // Load draft trip
  useEffect(() => {
    const draft = getDraftTrip();
    setDraftTrip(draft);
  }, []);

  // Categorize trips
  const scheduledTrips = trips?.filter((t: ITrip) => t.status === 'scheduled' || t.status === 'active') || [];
  const completedTrips = trips?.filter((t: ITrip) => t.status === 'completed') || [];
  const cancelledTrips = trips?.filter((t: ITrip) => t.status === 'cancelled') || [];

  const handleDraftSubmitted = () => {
    setDraftTrip(null);
    // Refresh trips list
    window.location.reload();
  };

  const renderTrips = (tripList: ITrip[], emptyMessage: string) => {
    if (tripList.length === 0) {
      return (
        <Box bg={cardBg} borderRadius="xl" borderWidth="1px" borderColor={borderColor} p={10} textAlign="center">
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
        {tripList.map((trip) => (
          <TripCard key={trip.id} trip={trip} isMyTrip />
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
            My Trips
          </Heading>
          <Text color={mutedColor}>Manage trips you're offering as a driver</Text>
        </Box>
        <Link href="/trips/new">
          <Button colorPalette="teal">
            <Plus size={18} />
            Create New Trip
          </Button>
        </Link>
      </Flex>

      {isLoading ? (
        <Flex justify="center" align="center" py={20}>
          <Spinner size="xl" color="teal.500" />
        </Flex>
      ) : error ? (
        <Box bg={cardBg} borderRadius="xl" borderWidth="1px" borderColor={borderColor} p={10} textAlign="center">
          <Text color="red.500">Failed to load your trips. Please try again.</Text>
        </Box>
      ) : !trips || trips.length === 0 ? (
        <Box bg={cardBg} borderRadius="xl" borderWidth="1px" borderColor={borderColor} p={10} textAlign="center">
          <VStack gap={4}>
            <Box p={4} borderRadius="full" bg={emptyStateBg}>
              <Car size={48} color={mutedColor} />
            </Box>
            <Heading size="md">No trips yet</Heading>
            <Text color={mutedColor} maxW="400px">
              You haven't created any trips yet. Start offering rides to earn money and help fellow travelers.
            </Text>
            <Link href="/trips/new">
              <Button colorPalette="teal">
                <Plus size={16} />
                Create Your First Trip
              </Button>
            </Link>
          </VStack>
        </Box>
      ) : (
        <CustomTabs
          variant="enclosed"
          items={[
            ...(draftTrip
              ? [
                  {
                    title: (
                      <HStack gap={2}>
                        <Text>Drafts</Text>
                        <Badge colorPalette="orange" borderRadius="full">
                          1
                        </Badge>
                      </HStack>
                    ),
                    value: 'drafts',
                    icon: <FileText size={16} />,
                    content: (
                      <Grid
                        templateColumns={{
                          base: '1fr',
                          md: 'repeat(2, 1fr)',
                          lg: 'repeat(3, 1fr)',
                        }}
                        gap={4}
                      >
                        <DraftTripCard draft={draftTrip} onDraftSubmitted={handleDraftSubmitted} />
                      </Grid>
                    ),
                  },
                ]
              : []),
            {
              title: (
                <HStack gap={2}>
                  <Text>Upcoming</Text>
                  {scheduledTrips.length > 0 && (
                    <Badge colorPalette="teal" borderRadius="full">
                      {scheduledTrips.length}
                    </Badge>
                  )}
                </HStack>
              ),
              value: 'scheduled',
              content: renderTrips(scheduledTrips, 'No upcoming trips. Create one to start earning!'),
            },
            {
              title: (
                <HStack gap={2}>
                  <Text>Completed</Text>
                  {completedTrips.length > 0 && (
                    <Badge colorPalette="gray" borderRadius="full">
                      {completedTrips.length}
                    </Badge>
                  )}
                </HStack>
              ),
              value: 'completed',
              content: renderTrips(completedTrips, 'No completed trips yet.'),
            },
            {
              title: (
                <HStack gap={2}>
                  <Text>Cancelled</Text>
                  {cancelledTrips.length > 0 && (
                    <Badge colorPalette="red" borderRadius="full">
                      {cancelledTrips.length}
                    </Badge>
                  )}
                </HStack>
              ),
              value: 'cancelled',
              content: renderTrips(cancelledTrips, 'No cancelled trips.'),
            },
          ]}
        />
      )}
    </Box>
  );
}
