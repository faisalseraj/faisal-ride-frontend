'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Box,  Flex, Grid, Text, HStack, VStack, IconButton, Collapsible } from '@chakra-ui/react';
import { Search, Filter, ChevronUp, X } from 'lucide-react';
import { useColorModeValue } from '@/components/ui/color-mode';
import { SearchTripsQuery } from '@/app/_services/trips.service';
import { Switch } from '@/components/ui/switch';
import CustomInputField from '@/components/Inputs/CustomInputField';
import { useGoogleMaps } from '@/app/_hooks/useGoogleMaps';
import { Autocomplete } from '@react-google-maps/api';
import Button from '@/components/ui/button';

interface TripFiltersProps {
  onSearch: (filters: SearchTripsQuery) => void;
  initialFilters?: SearchTripsQuery;
}

export function TripFilters({ onSearch, initialFilters = {} }: TripFiltersProps) {
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const mutedColor = useColorModeValue('gray.600', 'gray.400');
  const prefBg = useColorModeValue('gray.50', 'gray.700');
  const { isLoaded } = useGoogleMaps();

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [filters, setFilters] = useState<SearchTripsQuery>(initialFilters);
  const [originAddress, setOriginAddress] = useState('');
  const [destinationAddress, setDestinationAddress] = useState('');

  const originAutocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
  const destinationAutocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);

  // Sync filters with initialFilters when they change
  useEffect(() => {
    setFilters(initialFilters);
    // Set address strings from coordinates if available
    if (initialFilters.originLatitude && initialFilters.originLongitude) {
      // Reverse geocode to get address
      if (typeof window !== 'undefined' && window.google?.maps) {
        const geocoder = new google.maps.Geocoder();
        geocoder.geocode(
          { location: { lat: initialFilters.originLatitude, lng: initialFilters.originLongitude } },
          (results, status) => {
            if (status === 'OK' && results?.[0]) {
              setOriginAddress(results[0].formatted_address);
            }
          }
        );
      }
    }
    if (initialFilters.destinationLatitude && initialFilters.destinationLongitude) {
      if (typeof window !== 'undefined' && window.google?.maps) {
        const geocoder = new google.maps.Geocoder();
        geocoder.geocode(
          { location: { lat: initialFilters.destinationLatitude, lng: initialFilters.destinationLongitude } },
          (results, status) => {
            if (status === 'OK' && results?.[0]) {
              setDestinationAddress(results[0].formatted_address);
            }
          }
        );
      }
    }
  }, [initialFilters]);

  const handleFilterChange = (key: keyof SearchTripsQuery, value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleOriginPlaceSelected = useCallback((place: google.maps.places.PlaceResult | null) => {
    if (!place?.geometry?.location) return;

    const lat = place.geometry.location.lat();
    const lng = place.geometry.location.lng();
    const address = place.formatted_address || '';

    setOriginAddress(address);
    handleFilterChange('originLatitude', lat);
    handleFilterChange('originLongitude', lng);
    handleFilterChange('originRadius', 0.1); // Default radius ~11km
  }, []);

  const handleDestinationPlaceSelected = useCallback((place: google.maps.places.PlaceResult | null) => {
    if (!place?.geometry?.location) return;

    const lat = place.geometry.location.lat();
    const lng = place.geometry.location.lng();
    const address = place.formatted_address || '';

    setDestinationAddress(address);
    handleFilterChange('destinationLatitude', lat);
    handleFilterChange('destinationLongitude', lng);
    handleFilterChange('destinationRadius', 0.1); // Default radius ~11km
  }, []);

  const handleSearch = () => {
    // Clean up empty values
    const cleanFilters = Object.fromEntries(
      Object.entries(filters).filter(([_, v]) => {
        if (v === '' || v === undefined || v === null) return false;
        // Don't include false boolean values unless they're explicitly set
        if (typeof v === 'boolean' && v === false && !Object.keys(initialFilters).includes(_)) return false;
        return true;
      })
    ) as SearchTripsQuery;
    onSearch(cleanFilters);
  };

  const handleClear = () => {
    setFilters({});
    setOriginAddress('');
    setDestinationAddress('');
    onSearch({});
  };

  return (
    <Box bg={cardBg} borderRadius="xl" borderWidth="1px" borderColor={borderColor} p={4}>
      {/* Main Search Bar */}
      <Grid templateColumns={{ base: '1fr', md: '1fr 1fr auto auto' }} gap={3} mb={3} alignItems="end">
        {/* From Location */}
        <Flex align="center" gap={2}>
          <Box w="8px" h="8px" borderRadius="full" bg="green.500" flexShrink={0} mt={2} />
          <Box w="100%" h="100%">
            {isLoaded ? (
              <Autocomplete
                onLoad={(autocomplete) => {
                  originAutocompleteRef.current = autocomplete;
                }}
                onPlaceChanged={() => {
                  const place = originAutocompleteRef.current?.getPlace();
                  handleOriginPlaceSelected(place || null);
                }}
                options={{
                  fields: ['geometry', 'formatted_address'],
                  types: ['geocode'],
                }}
              >
                <CustomInputField
                  label=""
                  placeholder="From (city or address)"
                  value={originAddress}
                  onChange={(e) => {
                    setOriginAddress(e.target.value);
                    // Clear coordinates if address is cleared
                    if (!e.target.value) {
                      handleFilterChange('originLatitude', undefined);
                      handleFilterChange('originLongitude', undefined);
                      handleFilterChange('originRadius', undefined);
                    }
                  }}
                  mt={0}
                />
              </Autocomplete>
            ) : (
              <CustomInputField
                label=""
                placeholder="From (city or address)"
                value={originAddress}
                onChange={(e) => {
                  setOriginAddress(e.target.value);
                  if (!e.target.value) {
                    handleFilterChange('originLatitude', undefined);
                    handleFilterChange('originLongitude', undefined);
                    handleFilterChange('originRadius', undefined);
                  }
                }}
                mt={0}
              />
            )}
          </Box>
        </Flex>

        {/* To Location */}
        <Flex align="center" gap={2}>
          <Box w="8px" h="8px" borderRadius="full" bg="red.500" flexShrink={0} mt={2} />
          <Box w="100%" h="100%">
            {isLoaded ? (
              <Autocomplete
                onLoad={(autocomplete) => {
                  destinationAutocompleteRef.current = autocomplete;
                }}
                onPlaceChanged={() => {
                  const place = destinationAutocompleteRef.current?.getPlace();
                  handleDestinationPlaceSelected(place || null);
                }}
                options={{
                  fields: ['geometry', 'formatted_address'],
                  types: ['geocode'],
                }}
              >
                <CustomInputField
                  label=""
                  placeholder="To (city or address)"
                  value={destinationAddress}
                  onChange={(e) => {
                    setDestinationAddress(e.target.value);
                    // Clear coordinates if address is cleared
                    if (!e.target.value) {
                      handleFilterChange('destinationLatitude', undefined);
                      handleFilterChange('destinationLongitude', undefined);
                      handleFilterChange('destinationRadius', undefined);
                    }
                  }}
                  mt={0}
                />
              </Autocomplete>
            ) : (
              <CustomInputField
                label=""
                placeholder="To (city or address)"
                value={destinationAddress}
                onChange={(e) => {
                  setDestinationAddress(e.target.value);
                  if (!e.target.value) {
                    handleFilterChange('destinationLatitude', undefined);
                    handleFilterChange('destinationLongitude', undefined);
                    handleFilterChange('destinationRadius', undefined);
                  }
                }}
                mt={0}
              />
            )}
          </Box>
        </Flex>
        <Flex align="center" gap={2}>
          <Box w="8px" h="8px" borderRadius="full" bg="red.500" flexShrink={0} mt={2} />

          {/* Date */}
          <CustomInputField
            label=""
            type="date-time"
            placeholder="Date"
            value={filters.departureDate || ''}
            onChange={(e) => handleFilterChange('departureDate', e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSearch();
              }
            }}

            mt={0}
          />
        </Flex>
        {/* Search Button */}
        <HStack gap={2}>
          <Button colorPalette="teal" onClick={handleSearch}>
            <Search size={16} />
            Search
          </Button>
          <IconButton aria-label="Toggle filters" variant="outline" onClick={() => setShowAdvanced(!showAdvanced)}>
            {showAdvanced ? <ChevronUp size={16} /> : <Filter size={16} />}
          </IconButton>
        </HStack>
      </Grid>

      {/* Advanced Filters */}
      <Collapsible.Root open={showAdvanced}>
        <Collapsible.Content>
          <Box pt={4} borderTop="1px" borderColor={borderColor}>
            <Text fontSize="sm" fontWeight="600" mb={3} color={mutedColor}>
              Advanced Filters
            </Text>

            <Grid templateColumns={{ base: '1fr',  md: 'repeat(4, 1fr)' }} gap={4}>
              {/* Date Range */}
              <CustomInputField
                label="From Date"
                type="date"
                value={filters.departureDateFrom || ''}
                onChange={(e) => handleFilterChange('departureDateFrom', e.target.value)}
                mt={0}
              />

              <CustomInputField
                label="To Date"
                type="date"
                value={filters.departureDateTo || ''}
                onChange={(e) => handleFilterChange('departureDateTo', e.target.value)}
                mt={0}
              />

              {/* Price & Seats */}
              <CustomInputField
                label="Max Price (PKR)"
                type="number"
                placeholder="Any"
                value={filters.maxPrice || ''}
                onChange={(e) => handleFilterChange('maxPrice', e.target.value ? parseFloat(e.target.value) : undefined)}
                mt={0}
              />

              <CustomInputField
                label="Min Seats"
                type="number"
                min={1}
                placeholder="1"
                value={filters.minSeats || ''}
                onChange={(e) => handleFilterChange('minSeats', e.target.value ? parseInt(e.target.value) : undefined)}
                mt={0}
              />
            </Grid>

            {/* Preferences */}
            <Grid templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)' }} gap={4} mt={4}>
              <Flex justify="space-between" align="center" p={2} borderRadius="md" bg={prefBg}>
                <Text fontSize="sm">Smoking OK</Text>
                <Switch
                  checked={filters.smokingAllowed || false}
                  onCheckedChange={(e) => handleFilterChange('smokingAllowed', e.checked || undefined)}
                />
              </Flex>

              <Flex justify="space-between" align="center" p={2} borderRadius="md" bg={prefBg}>
                <Text fontSize="sm">Pets OK</Text>
                <Switch
                  checked={filters.petsAllowed || false}
                  onCheckedChange={(e) => handleFilterChange('petsAllowed', e.checked || undefined)}
                />
              </Flex>

              <Box>
                <Text fontSize="sm" fontWeight="500" mb={1}>
                  Gender Pref.
                </Text>
                <Flex gap={1}>
                  {(['any', 'male', 'female'] as const).map((g) => (
                    <Button
                      key={g}
                      size="xs"
                      variant={filters.genderPreference === g ? 'solid' : 'outline'}
                      colorPalette={filters.genderPreference === g ? 'teal' : 'gray'}
                      onClick={() => handleFilterChange('genderPreference', g === 'any' ? undefined : g)}
                    >
                      {g.charAt(0).toUpperCase()}
                    </Button>
                  ))}
                </Flex>
              </Box>
            </Grid>

            {/* Sort Options */}
            <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)' }} gap={4} mt={4}>
              <Box>
                <Text fontSize="sm" fontWeight="500" mb={1}>
                  Sort By
                </Text>
                <Flex gap={1}>
                  {[
                    { value: 'departureDate', label: 'Date' },
                    { value: 'pricePerSeat', label: 'Price' },
                    { value: 'createdAt', label: 'Recent' },
                  ].map((opt) => (
                    <Button
                      key={opt.value}
                      size="xs"
                      variant={filters.sortBy === opt.value ? 'solid' : 'outline'}
                      colorPalette={filters.sortBy === opt.value ? 'teal' : 'gray'}
                      onClick={() => handleFilterChange('sortBy', opt.value as any)}
                    >
                      {opt.label}
                    </Button>
                  ))}
                </Flex>
              </Box>

              <Box>
                <Text fontSize="sm" fontWeight="500" mb={1}>
                  Order
                </Text>
                <Flex gap={1}>
                  {[
                    { value: 'asc', label: 'Ascending' },
                    { value: 'desc', label: 'Descending' },
                  ].map((opt) => (
                    <Button
                      key={opt.value}
                      size="xs"
                      variant={filters.sortOrder === opt.value ? 'solid' : 'outline'}
                      colorPalette={filters.sortOrder === opt.value ? 'teal' : 'gray'}
                      onClick={() => handleFilterChange('sortOrder', opt.value as any)}
                    >
                      {opt.label}
                    </Button>
                  ))}
                </Flex>
              </Box>
            </Grid>

            {/* Clear Filters */}
            <Flex justify="flex-end" mt={4}>
              <Button size="sm" variant="ghost" onClick={handleClear}>
                <X size={14} />
                Clear All Filters
              </Button>
            </Flex>
          </Box>
        </Collapsible.Content>
      </Collapsible.Root>
    </Box>
  );
}

export default TripFilters;
