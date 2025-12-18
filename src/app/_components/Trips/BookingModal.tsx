'use client';

import { useState, useEffect } from 'react';
import { Box, Flex, Grid, Heading, Text, VStack, HStack, Textarea } from '@chakra-ui/react';
import { Button } from '@/components/ui/button';
import { Users, DollarSign, MapPin } from 'lucide-react';
import { useColorModeValue } from '@/components/ui/color-mode';
import { ITrip, BookTripDTO } from '@/app/_services/trips.service';
import CustomInputField from '@/components/Inputs/CustomInputField';
import { formatPrice, formatPriceCompact, getCurrency } from '@/app/_utils/currency';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { useSelf } from '@/app/_hooks/useSelf';
import { useRouter } from 'next/navigation';
import { saveBookingDraft } from '@/app/_utils/processDraftBookings';
import { toaster } from '@/components/ui/toaster';
import { LocationPickerDialog } from './LocationPickerDialog';
import InputComponent from '@/components/Inputs/CustomInputField';

interface BookingModalProps {
  trip: ITrip;
  isOpen: boolean;
  onClose: () => void;
  onBook: (bookingData: BookTripDTO) => void;
  isLoading?: boolean;
}

export function BookingModal({ trip, isOpen, onClose, onBook, isLoading = false }: BookingModalProps) {
  const router = useRouter();
  const { self } = useSelf();
  const cardBg = useColorModeValue('white', 'gray.800');
  const prefBg = useColorModeValue('gray.50', 'gray.700');
  const tealBg = useColorModeValue('teal.50', 'teal.900');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const mutedColor = useColorModeValue('gray.600', 'gray.400');

  const [seats, setSeats] = useState(1);
  const [pickupLocation, setPickupLocation] = useState<{ address: string; latitude: number; longitude: number } | null>(
    null
  );
  const [dropoffLocation, setDropoffLocation] = useState<{ address: string; latitude: number; longitude: number } | null>(
    null
  );
  const [pickupNote, setPickupNote] = useState('');
  const [isMounted, setIsMounted] = useState(false);
  const [isPickupPickerOpen, setIsPickupPickerOpen] = useState(false);
  const [isDropoffPickerOpen, setIsDropoffPickerOpen] = useState(false);

  // Prevent hydration errors by only rendering conditional content after mount
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const totalPrice = seats * trip.pricePerSeat;

  // Theme-aware colors for seats selection box
  const seatsBoxBg = useColorModeValue('white', 'gray.800');
  const seatsBoxBorder = useColorModeValue('teal.300', 'teal.600');
  const seatsBoxText = useColorModeValue('teal.600', 'teal.400');
  const seatsSectionBg = useColorModeValue('teal.50', 'teal.900/20');
  const seatsSectionBorder = useColorModeValue('teal.200', 'teal.700');
  const seatsSectionText = useColorModeValue('teal.700', 'teal.300');
  const seatsSectionGradient = useColorModeValue(
    'linear(to-br, teal.50, cyan.50)',
    'linear(to-br, teal.900/20, cyan.900/20)'
  );
  const availableBoxBg = useColorModeValue('blue.100', 'blue.900/40');
  const availableBoxBorder = useColorModeValue('blue.300', 'blue.700');
  const availableBoxText = useColorModeValue('blue.700', 'blue.300');

  const handleBook = () => {
    // Check if user is authenticated
    if (!self?.id) {
      // User not authenticated - save booking draft and redirect to auth
      const bookingData: BookTripDTO = {
        seats,
      };

      if (pickupLocation) {
        bookingData.pickupLocation = {
          address: pickupLocation.address,
          latitude: pickupLocation.latitude,
          longitude: pickupLocation.longitude,
        };
      }

      if (dropoffLocation) {
        bookingData.dropoffLocation = {
          address: dropoffLocation.address,
          latitude: dropoffLocation.latitude,
          longitude: dropoffLocation.longitude,
        };
      }

      if (pickupNote.trim()) {
        bookingData.pickupNote = pickupNote.trim();
      }

      // Save booking draft
      saveBookingDraft({
        tripId: trip.id!,
        bookingData,
        createdAt: new Date().toISOString(),
      });

      // Close modal and redirect to signin
      onClose();
      router.push(
        `/auth/signin?redirectTo=${process.env.NEXT_PUBLIC_FRONTEND_URL}${encodeURIComponent(`/trips/${trip.id}`)}`
      );

      toaster.create({
        title: 'Sign in required',
        description: 'Please sign in or create an account to confirm your booking.',
        type: 'info',
        duration: 5000,
      });

      return;
    }

    // User is authenticated - proceed with booking
    const bookingData: BookTripDTO = {
      seats,
    };

    if (pickupLocation) {
      bookingData.pickupLocation = {
        address: pickupLocation.address,
        latitude: pickupLocation.latitude,
        longitude: pickupLocation.longitude,
      };
    }

    if (dropoffLocation) {
      bookingData.dropoffLocation = {
        address: dropoffLocation.address,
        latitude: dropoffLocation.latitude,
        longitude: dropoffLocation.longitude,
      };
    }

    if (pickupNote.trim()) {
      bookingData.pickupNote = pickupNote.trim();
    }

    onBook(bookingData);
  };

  return (
    <DialogComponent isOpen={isOpen} onOpenChange={(details) => !details.open && onClose()} title="Book This Trip" size="md">
      <VStack gap={4} align="stretch">
        {/* Trip Summary */}
        <Box p={4} borderRadius="lg" bg={prefBg}>
          <Flex align="center" gap={2} mb={2}>
            <Box w="8px" h="8px" borderRadius="full" bg="green.500" />
            <Text fontSize="sm" fontWeight="500">
              {trip.origin.city || trip.origin.address}
            </Text>
          </Flex>
          <Box ml="3px" borderLeft="2px dashed" borderColor={mutedColor} h="12px" />
          <Flex align="center" gap={2}>
            <Box w="8px" h="8px" borderRadius="full" bg="red.500" />
            <Text fontSize="sm" fontWeight="500">
              {trip.destination.city || trip.destination.address}
            </Text>
          </Flex>
        </Box>

        {/* Seats Selection */}
        <Box p={4} borderRadius="xl" bgGradient={seatsSectionGradient} borderWidth="2px" borderColor={seatsSectionBorder}>
          <Text fontSize="md" fontWeight="700" mb={3} color={seatsSectionText}>
            Select Number of Seats
          </Text>
          <Flex align="center" justify="space-between" gap={4}>
            <HStack gap={3}>
              <Button
                size="md"
                variant="solid"
                colorPalette="teal"
                onClick={() => setSeats(Math.max(1, seats - 1))}
                disabled={seats <= 1}
                borderRadius="lg"
                fontWeight="700"
                minW="48px"
                h="48px"
                _disabled={{ opacity: 0.4, cursor: 'not-allowed' }}
              >
                -
              </Button>
              <Box
                minW="60px"
                textAlign="center"
                p={3}
                borderRadius="lg"
                bg={seatsBoxBg}
                borderWidth="2px"
                borderColor={seatsBoxBorder}
              >
                <Text fontWeight="800" fontSize="2xl" color={seatsBoxText}>
                  {seats}
                </Text>
              </Box>
              <Button
                size="md"
                variant="solid"
                colorPalette="teal"
                onClick={() => setSeats(Math.min(trip.availableSeats, seats + 1))}
                disabled={seats >= trip.availableSeats}
                fontWeight="700"
                minW="48px"
                h="48px"
                _disabled={{ opacity: 0.4, cursor: 'not-allowed' }}
              >
                +
              </Button>
            </HStack>
            <Box px={3} py={2} borderRadius="lg" bg={availableBoxBg} borderWidth="1px" borderColor={availableBoxBorder}>
              <Text fontSize="sm" fontWeight="700" color={availableBoxText}>
                {trip.availableSeats} available
              </Text>
            </Box>
          </Flex>
          {seats > trip.availableSeats && (
            <Text fontSize="xs" color="red.500" mt={2} fontWeight="600">
              ⚠️ Maximum {trip.availableSeats} seat{trip.availableSeats !== 1 ? 's' : ''} available
            </Text>
          )}
        </Box>

        {/* Pickup Location */}
        <Box>
          <Text fontSize="sm" fontWeight="500" mb={2}>
            Pickup Location (Optional)
          </Text>
          {pickupLocation ? (
            <Box
              p={3}
              borderRadius="lg"
              bg="teal.50"
              borderWidth="1px"
              borderColor="teal.200"
              _dark={{ bg: 'teal.900/20', borderColor: 'teal.700' }}
            >
              <HStack justify="space-between" align="start">
                <VStack align="start" gap={0} flex={1}>
                  <Text fontSize="xs" fontWeight="600" color="teal.700" _dark={{ color: 'teal.300' }}>
                    Selected:
                  </Text>
                  <Text fontSize="sm" color="teal.600" _dark={{ color: 'teal.400' }}>
                    {pickupLocation.address}
                  </Text>
                </VStack>
                <HStack gap={2}>
                  <Button size="xs" variant="ghost" colorPalette="teal" onClick={() => setIsPickupPickerOpen(true)}>
                    Change
                  </Button>
                  <Button size="xs" variant="ghost" colorPalette="red" onClick={() => setPickupLocation(null)}>
                    Remove
                  </Button>
                </HStack>
              </HStack>
            </Box>
          ) : (
            <Button
              size="sm"
              variant="outline"
              colorPalette="teal"
              onClick={() => setIsPickupPickerOpen(true)}
              leftIcon={<MapPin size={16} />}
              w="100%"
            >
              Select Pickup Location
            </Button>
          )}
        </Box>

        {/* Drop-off Location */}
        <Box>
          <Text fontSize="sm" fontWeight="500" mb={2}>
            Drop-off Location (Optional)
          </Text>
          {dropoffLocation ? (
            <Box
              p={3}
              borderRadius="lg"
              bg="teal.50"
              borderWidth="1px"
              borderColor="teal.200"
              _dark={{ bg: 'teal.900/20', borderColor: 'teal.700' }}
            >
              <HStack justify="space-between" align="start">
                <VStack align="start" gap={0} flex={1}>
                  <Text fontSize="xs" fontWeight="600" color="teal.700" _dark={{ color: 'teal.300' }}>
                    Selected:
                  </Text>
                  <Text fontSize="sm" color="teal.600" _dark={{ color: 'teal.400' }}>
                    {dropoffLocation.address}
                  </Text>
                </VStack>
                <HStack gap={2}>
                  <Button size="xs" variant="ghost" colorPalette="teal" onClick={() => setIsDropoffPickerOpen(true)}>
                    Change
                  </Button>
                  <Button size="xs" variant="ghost" colorPalette="red" onClick={() => setDropoffLocation(null)}>
                    Remove
                  </Button>
                </HStack>
              </HStack>
            </Box>
          ) : (
            <Button
              size="sm"
              variant="outline"
              colorPalette="teal"
              onClick={() => setIsDropoffPickerOpen(true)}
              leftIcon={<MapPin size={16} />}
              w="100%"
            >
              Select Drop-off Location
            </Button>
          )}
        </Box>

        {/* Pickup Note */}
        <Box>
          <InputComponent
            name="pickupNote"
            label="Pickup Note"
            value={pickupNote}
            onChange={(e) => setPickupNote(e.target.value)}
            placeholder="Leave a note for the driver about where to pick you up (e.g., 'I'll be waiting at the main entrance', 'Look for the blue car')"
            rows={3}
            maxLength={500}
            resize="vertical"
            type='textarea'
          />
        </Box>

        {/* Price Summary */}
        <Box p={4} borderRadius="lg" bg={tealBg} borderWidth="1px" borderColor="teal.200">
          <Flex justify="space-between" align="center">
            <VStack align="start" gap={0}>
              <Text fontSize="sm" color={mutedColor}>
                {seats} seat{seats > 1 ? 's' : ''} × {formatPriceCompact(trip.pricePerSeat, trip.currency)}
              </Text>
              <Text fontSize="xs" color={mutedColor}>
                {trip.currency || getCurrency()}
              </Text>
            </VStack>
            <Text fontSize="2xl" fontWeight="700" color="teal.500">
              {formatPrice(totalPrice, trip.currency)}
            </Text>
          </Flex>
        </Box>
      </VStack>

      <MainFooter>
        <Flex gap={3} justify="flex-end" w="100%">
          <Button variant="ghost" colorPalette="gray" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="solid"
            colorPalette="teal"
            px={4}
            onClick={handleBook}
            loading={isLoading}
            disabled={seats < 1 || seats > trip.availableSeats}
          >
            Confirm Booking
          </Button>
        </Flex>
      </MainFooter>

      {/* Location Picker Dialogs */}
      <LocationPickerDialog
        isOpen={isPickupPickerOpen}
        onClose={() => setIsPickupPickerOpen(false)}
        onConfirm={(location) => {
          setPickupLocation(location);
          setIsPickupPickerOpen(false);
        }}
        title="Select Pickup Location"
        initialLocation={pickupLocation}
      />

      <LocationPickerDialog
        isOpen={isDropoffPickerOpen}
        onClose={() => setIsDropoffPickerOpen(false)}
        onConfirm={(location) => {
          setDropoffLocation(location);
          setIsDropoffPickerOpen(false);
        }}
        title="Select Drop-off Location"
        initialLocation={dropoffLocation}
      />
    </DialogComponent>
  );
}

export default BookingModal;
