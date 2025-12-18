'use client';

import {
  ArrowRight,
  Calendar,
  Car,
  Cigarette,
  Dog,
  DollarSign,
  Luggage,
  MapPin,
  MessageCircle,
  Music,
} from 'lucide-react';
import {
  Box,
  Button,
  Flex,
  Grid,
  HStack,
  Heading,
  Text,
  VStack,
} from '@chakra-ui/react';
import { CreateTripDTO, ILocation } from '@/app/_services/trips.service';

import CustomInputField from '@/components/Inputs/CustomInputField';
import { Switch } from '@/components/ui/switch';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useState } from 'react';
import { getCurrency } from '@/app/_utils/currency';

interface TripFormProps {
  initialData?: Partial<CreateTripDTO>;
  onSubmit: (data: CreateTripDTO) => void;
  isLoading?: boolean;
  submitLabel?: string;
}

export function TripForm({
  initialData,
  onSubmit,
  isLoading = false,
  submitLabel = 'Create Trip',
}: TripFormProps) {
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const mutedColor = useColorModeValue('gray.600', 'gray.400');
  const prefBg = useColorModeValue('gray.50', 'gray.700');

  // Form state
  const [originAddress, setOriginAddress] = useState(initialData?.origin?.address || '');
  const [originCity, setOriginCity] = useState(initialData?.origin?.city || '');
  const [originLatitude, setOriginLatitude] = useState(initialData?.origin?.latitude?.toString() || '');
  const [originLongitude, setOriginLongitude] = useState(initialData?.origin?.longitude?.toString() || '');
  
  const [destinationAddress, setDestinationAddress] = useState(initialData?.destination?.address || '');
  const [destinationCity, setDestinationCity] = useState(initialData?.destination?.city || '');
  const [destinationLatitude, setDestinationLatitude] = useState(initialData?.destination?.latitude?.toString() || '');
  const [destinationLongitude, setDestinationLongitude] = useState(initialData?.destination?.longitude?.toString() || '');
  
  const [departureDate, setDepartureDate] = useState(initialData?.departureDate || '');
  const [departureTime, setDepartureTime] = useState(initialData?.departureTime || '');
  const [estimatedDuration, setEstimatedDuration] = useState(initialData?.estimatedDuration?.toString() || '');
  
  const [totalSeats, setTotalSeats] = useState(initialData?.totalSeats?.toString() || '3');
  const [pricePerSeat, setPricePerSeat] = useState(initialData?.pricePerSeat?.toString() || '25');
  const [currency, setCurrency] = useState(initialData?.currency || getCurrency());
  
  const [smokingAllowed, setSmokingAllowed] = useState(initialData?.smokingAllowed || false);
  const [petsAllowed, setPetsAllowed] = useState(initialData?.petsAllowed || false);
  const [musicAllowed, setMusicAllowed] = useState<boolean>(initialData?.musicAllowed || true);
  const [luggageSpace, setLuggageSpace] = useState<boolean>(initialData?.luggageSpace || true);
  const [maxLuggage, setMaxLuggage] = useState(initialData?.maxLuggage?.toString() || '2');
  
  const [chatPreference, setChatPreference] = useState<'quiet' | 'friendly' | 'any'>(
    initialData?.chatPreference || 'friendly'
  );
  const [genderPreference, setGenderPreference] = useState<'male' | 'female' | 'any'>(
    initialData?.genderPreference || 'any'
  );
  
  const [description, setDescription] = useState(initialData?.description || '');

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const origin: ILocation = {
      address: originAddress,
      city: originCity,
      latitude: parseFloat(originLatitude) || 0,
      longitude: parseFloat(originLongitude) || 0,
    };

    const destination: ILocation = {
      address: destinationAddress,
      city: destinationCity,
      latitude: parseFloat(destinationLatitude) || 0,
      longitude: parseFloat(destinationLongitude) || 0,
    };

    const tripData: CreateTripDTO = {
      origin,
      destination,
      departureDate,
      departureTime,
      totalSeats: parseInt(totalSeats) || 3,
      pricePerSeat: parseFloat(pricePerSeat) || 25,
      currency: currency || getCurrency(),
      smokingAllowed,
      petsAllowed,
      musicAllowed,
      chatPreference,
      genderPreference,
      luggageSpace,
      maxLuggage: luggageSpace ? parseInt(maxLuggage) || 2 : 0,
      description,
      estimatedDuration: estimatedDuration ? parseInt(estimatedDuration) : undefined,
    };

    onSubmit(tripData);
  };

  return (
    <Box as="form" onSubmit={handleFormSubmit}>
      <VStack gap={6} align="stretch">
        {/* Route Section */}
        <Box bg={cardBg} borderRadius="xl" borderWidth="1px" borderColor={borderColor} p={6}>
          <Heading size="sm" mb={4} display="flex" alignItems="center" gap={2}>
            <MapPin size={18} />
            Route Details
          </Heading>

          <Grid templateColumns={{ base: '1fr', md: '1fr auto 1fr' }} gap={4} alignItems="start">
            {/* Origin */}
            <VStack align="stretch" gap={1}>
              <Text fontWeight="600" fontSize="sm" color="green.500">
                From (Pickup)
              </Text>
              <CustomInputField
                label="Address"
                name="originAddress"
                placeholder="123 Main St"
                required
                value={originAddress}
                onChange={(e) => setOriginAddress(e.target.value)}
                mt={2}
              />
              <CustomInputField
                label="City"
                name="originCity"
                placeholder="New York"
                value={originCity}
                onChange={(e) => setOriginCity(e.target.value)}
                mt={2}
              />
              <Grid templateColumns="1fr 1fr" gap={2}>
                <CustomInputField
                  label="Latitude"
                  name="originLatitude"
                  type="number"
                  placeholder="40.7128"
                  value={originLatitude}
                  onChange={(e) => setOriginLatitude(e.target.value)}
                  mt={2}
                />
                <CustomInputField
                  label="Longitude"
                  name="originLongitude"
                  type="number"
                  placeholder="-74.0060"
                  value={originLongitude}
                  onChange={(e) => setOriginLongitude(e.target.value)}
                  mt={2}
                />
              </Grid>
            </VStack>

            {/* Arrow */}
            <Flex
              justify="center"
              align="center"
              h="100%"
              display={{ base: 'none', md: 'flex' }}
              pt={8}
            >
              <ArrowRight size={24} color={mutedColor} />
            </Flex>

            {/* Destination */}
            <VStack align="stretch" gap={1}>
              <Text fontWeight="600" fontSize="sm" color="red.500">
                To (Drop-off)
              </Text>
              <CustomInputField
                label="Address"
                name="destinationAddress"
                placeholder="456 Oak Ave"
                required
                value={destinationAddress}
                onChange={(e) => setDestinationAddress(e.target.value)}
                mt={2}
              />
              <CustomInputField
                label="City"
                name="destinationCity"
                placeholder="Boston"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                mt={2}
              />
              <Grid templateColumns="1fr 1fr" gap={2}>
                <CustomInputField
                  label="Latitude"
                  name="destinationLatitude"
                  type="number"
                  placeholder="42.3601"
                  value={destinationLatitude}
                  onChange={(e) => setDestinationLatitude(e.target.value)}
                  mt={2}
                />
                <CustomInputField
                  label="Longitude"
                  name="destinationLongitude"
                  type="number"
                  placeholder="-71.0589"
                  value={destinationLongitude}
                  onChange={(e) => setDestinationLongitude(e.target.value)}
                  mt={2}
                />
              </Grid>
            </VStack>
          </Grid>
        </Box>

        {/* Schedule Section */}
        <Box bg={cardBg} borderRadius="xl" borderWidth="1px" borderColor={borderColor} p={6}>
          <Heading size="sm" mb={4} display="flex" alignItems="center" gap={2}>
            <Calendar size={18} />
            Schedule
          </Heading>

          <Grid templateColumns={{ base: '1fr', md: '1fr 1fr 1fr' }} gap={4}>
            <CustomInputField
              label="Departure Date"
              name="departureDate"
              type="date"
              required
              value={departureDate}
              onChange={(e) => setDepartureDate(e.target.value)}
              mt={0}
            />
            <CustomInputField
              label="Departure Time"
              name="departureTime"
              type="time"
              required
              value={departureTime}
              onChange={(e) => setDepartureTime(e.target.value)}
              mt={0}
            />
            <CustomInputField
              label="Est. Duration (minutes)"
              name="estimatedDuration"
              type="number"
              placeholder="120"
              value={estimatedDuration}
              onChange={(e) => setEstimatedDuration(e.target.value)}
              mt={0}
            />
          </Grid>
        </Box>

        {/* Seats & Pricing */}
        <Box bg={cardBg} borderRadius="xl" borderWidth="1px" borderColor={borderColor} p={6}>
          <Heading size="sm" mb={4} display="flex" alignItems="center" gap={2}>
            <DollarSign size={18} />
            Seats & Pricing
          </Heading>

          <Grid templateColumns={{ base: '1fr', md: '1fr 1fr 1fr' }} gap={4}>
            <CustomInputField
              label="Available Seats"
              name="totalSeats"
              type="number"
              required
              value={totalSeats}
              onChange={(e) => setTotalSeats(e.target.value)}
              mt={0}
            />
            <CustomInputField
              label={`Price per Seat (${getCurrency()})`}
              name="pricePerSeat"
              type="number"
              required
              value={pricePerSeat}
              onChange={(e) => setPricePerSeat(e.target.value)}
              mt={0}
            />
            <CustomInputField
              label="Currency"
              name="currency"
              placeholder={getCurrency()}
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              mt={0}
            />
          </Grid>
        </Box>

        {/* Preferences */}
        <Box bg={cardBg} borderRadius="xl" borderWidth="1px" borderColor={borderColor} p={6}>
          <Heading size="sm" mb={4} display="flex" alignItems="center" gap={2}>
            <Car size={18} />
            Trip Preferences
          </Heading>

          <Grid templateColumns={{ base: '1fr', md: 'repeat(3, 1fr)' }} gap={4}>
            <Flex justify="space-between" align="center" p={3} borderRadius="lg" bg={prefBg}>
              <HStack gap={2}>
                <Cigarette size={16} />
                <Text fontSize="sm">Smoking Allowed</Text>
              </HStack>
              <Switch
                checked={smokingAllowed}
                onCheckedChange={(e) => setSmokingAllowed(e.checked)}
              />
            </Flex>

            <Flex justify="space-between" align="center" p={3} borderRadius="lg" bg={prefBg}>
              <HStack gap={2}>
                <Dog size={16} />
                <Text fontSize="sm">Pets Allowed</Text>
              </HStack>
              <Switch
                checked={petsAllowed}
                onCheckedChange={(e) => setPetsAllowed(e.checked)}
              />
            </Flex>

            <Flex justify="space-between" align="center" p={3} borderRadius="lg" bg={prefBg}>
              <HStack gap={2}>
                <Music size={16} />
                <Text fontSize="sm">Music Allowed</Text>
              </HStack>
              <Switch
                checked={musicAllowed}
                onCheckedChange={(e) => setMusicAllowed(e.checked)}
              />
            </Flex>

            <Flex justify="space-between" align="center" p={3} borderRadius="lg" bg={prefBg}>
              <HStack gap={2}>
                <Luggage size={16} />
                <Text fontSize="sm">Luggage Space</Text>
              </HStack>
              <Switch
                checked={luggageSpace}
                onCheckedChange={(e) => setLuggageSpace(e.checked as boolean)}
              />
            </Flex>
          </Grid>

          {luggageSpace && (
            <Box mt={4}>
              <CustomInputField
                label="Max Luggage Pieces"
                name="maxLuggage"
                type="number"
                value={maxLuggage}
                onChange={(e) => setMaxLuggage(e.target.value)}
                mt={0}
              />
            </Box>
          )}

          <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap={4} mt={4}>
            <Box>
              <Text fontSize="sm" fontWeight="500" mb={2}>Chat Preference</Text>
              <Flex gap={2}>
                {(['quiet', 'friendly', 'any'] as const).map((pref) => (
                  <Button
                    key={pref}
                    size="sm"
                    variant={chatPreference === pref ? 'solid' : 'outline'}
                    colorPalette={chatPreference === pref ? 'teal' : 'gray'}
                    onClick={() => setChatPreference(pref)}
                    type="button"
                  >
                    {pref.charAt(0).toUpperCase() + pref.slice(1)}
                  </Button>
                ))}
              </Flex>
            </Box>

            <Box>
              <Text fontSize="sm" fontWeight="500" mb={2}>Gender Preference</Text>
              <Flex gap={2}>
                {(['any', 'male', 'female'] as const).map((pref) => (
                  <Button
                    key={pref}
                    size="sm"
                    variant={genderPreference === pref ? 'solid' : 'outline'}
                    colorPalette={genderPreference === pref ? 'teal' : 'gray'}
                    onClick={() => setGenderPreference(pref)}
                    type="button"
                  >
                    {pref.charAt(0).toUpperCase() + pref.slice(1)}
                  </Button>
                ))}
              </Flex>
            </Box>
          </Grid>
        </Box>

        {/* Description */}
        <Box bg={cardBg} borderRadius="xl" borderWidth="1px" borderColor={borderColor} p={6}>
          <Heading size="sm" mb={4} display="flex" alignItems="center" gap={2}>
            <MessageCircle size={18} />
            Additional Info
          </Heading>

          <CustomInputField
            label="Trip Description (optional)"
            name="description"
            type="textarea"
            placeholder="Add any additional details about your trip, pickup instructions, etc."
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            mt={0}
          />
        </Box>

        {/* Submit Button */}
        <Button
          type="submit"
          colorPalette="teal"
          size="lg"
          loading={isLoading}
          w="100%"
        >
          {submitLabel}
        </Button>
      </VStack>
    </Box>
  );
}

export default TripForm;
