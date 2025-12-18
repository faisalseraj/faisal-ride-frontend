'use client';

import { ArrowLeft, Car, Plus } from 'lucide-react';
import { Box, Flex, Grid, Heading, Spinner, Text, VStack } from '@chakra-ui/react';
import { Button } from '@/components/ui/button';
import { TripCard, TripFilters } from '../_components/Trips';

import ButtonComponent from '@/components/Buttons/Button';
import Link from 'next/link';
import { SearchTripsQuery } from '../_services/trips.service';
import { ThemeToggle } from '../_components/ThemeToggle';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useRouter } from 'next/navigation';
import { useSearchTrips } from '../_hooks/useTripsQueries';
import { useState } from 'react';
import { useTripSocket } from '../_hooks/useTripSocket';

export default function TripsPage() {
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const mutedColor = useColorModeValue('gray.600', 'gray.400');
  const emptyStateBg = useColorModeValue('gray.100', 'gray.700');
  const bgColor = useColorModeValue('gray.50', 'gray.900');
  const router = useRouter();
  const [filters, setFilters] = useState<SearchTripsQuery>({
    sortBy: 'departureDate',
    sortOrder: 'asc',
  });

  const { data: trips, isLoading, error } = useSearchTrips(filters);

  // Socket integration for real-time trip updates
  useTripSocket();

  const handleSearch = (newFilters: SearchTripsQuery) => {
    setFilters(newFilters);
  };

  return (
    <Box p={8} maxW="1400px" mx="auto">
      {/* Header */}
      <Button variant="ghost" size="sm" onClick={() => router.back()}>
        <ArrowLeft size={16} />
        <Text ml={2}>Back</Text>
      </Button>
      <Flex justify="space-between" align="center" mb={6} wrap="wrap" gap={4}>
        <Box>
          <Heading size="lg" mb={1}>
            All Trips
          </Heading>
          <Text color={mutedColor}>Browse and search available trips</Text>
        </Box>
        <Link href="/schedule-trip">
          <ButtonComponent bg="teal.500" _hover={{ bg: 'teal.600' }} leftIcon={<Plus size={18} />} size="md">
            Create Trip
          </ButtonComponent>
        </Link>
        <ThemeToggle />
      </Flex>

      {/* Filters */}
      <Box mb={6}>
        <TripFilters onSearch={handleSearch} initialFilters={filters} />
      </Box>

      {/* Results */}
      {isLoading ? (
        <Flex justify="center" align="center" py={20}>
          <Spinner size="xl" color="teal.500" />
        </Flex>
      ) : error ? (
        <Box bg={cardBg} borderRadius="xl" borderWidth="1px" borderColor={borderColor} p={10} textAlign="center">
          <Text color="red.500">Failed to load trips. Please try again.</Text>
        </Box>
      ) : !trips || trips.length === 0 ? (
        <Box bg={cardBg} borderRadius="xl" borderWidth="1px" borderColor={borderColor} p={10} textAlign="center">
          <VStack gap={4}>
            <Box p={4} borderRadius="full" bg={emptyStateBg}>
              <Car size={48} color={mutedColor} />
            </Box>
            <Heading size="md">No trips found</Heading>
            <Text color={mutedColor} maxW="400px">
              No trips match your search criteria. Try adjusting your filters or check back later.
            </Text>
          </VStack>
        </Box>
      ) : (
        <Box>
          <Text fontSize="sm" color={mutedColor} mb={4}>
            {trips.length} trip{trips.length !== 1 ? 's' : ''} found
          </Text>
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
        </Box>
      )}
    </Box>
  );
}
