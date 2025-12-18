'use client';

import { useState } from 'react';
import {
  Box,
  Button,
  Flex,
  Heading,
  Text,
  VStack,
  HStack,
  Badge,
  SimpleGrid,
} from '@chakra-ui/react';
import {
  MapPin,
  Calendar,
  Users,
  DollarSign,
  Check,
  X,
} from 'lucide-react';
import { useColorModeValue } from '@/components/ui/color-mode';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { format } from 'date-fns';
import { getDraftTrip, TripDraft, clearDraftTrip } from '@/app/_utils/processDraftTrips';
import { createTrip } from '@/app/_services/trips.service';
import { toaster } from '@/components/ui/toaster';
import { useRouter } from 'next/navigation';
import { formatPriceCompact, getCurrency } from '@/app/_utils/currency';
import { useSelf } from '@/app/_hooks/useSelf';
import { useSocketContext } from '@/app/_context/SocketContext';

interface DraftTripDialogProps {
  isOpen: boolean;
  onClose: () => void;
  draft: TripDraft;
}

export function DraftTripDialog({ isOpen, onClose, draft }: DraftTripDialogProps) {
  const router = useRouter();
  const { self } = useSelf();
  const { socket } = useSocketContext();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const cardBg = useColorModeValue('white', 'gray.800');
  const prefBg = useColorModeValue('gray.50', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const mutedColor = useColorModeValue('gray.600', 'gray.400');
  const accentColor = useColorModeValue('teal.500', 'teal.400');

  const handleSubmit = async () => {
    if (!self?.id) {
      toaster.create({
        title: 'Authentication required',
        description: 'Please sign in to submit your trip.',
        type: 'error',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      // Convert departureDateTime to date and time
      const dateObj = new Date(draft.departureDate!);
      const departureDate = dateObj.toISOString().split('T')[0];
      const departureTime = format(dateObj, 'HH:mm');

      const tripData = {
        origin: draft.origin!,
        destination: draft.destination!,
        departureDate,
        departureTime,
        // totalSeats in draft represents available seats, backend expects total capacity including driver
        totalSeats: (draft.totalSeats || 3) + 1,
        pricePerSeat: draft.pricePerSeat || 0,
        currency: draft.currency || getCurrency(),
        smokingAllowed: draft.smokingAllowed || false,
        petsAllowed: draft.petsAllowed || false,
        musicAllowed: draft.musicAllowed !== false,
        luggageSpace: draft.luggageSpace !== false,
        description: draft.description,
        vehicleId: draft.vehicleId,
      };

      const newTrip = await createTrip(tripData);

      // Emit socket event for real-time update
      if (socket && socket.connected) {
        socket.emit('tripEvent', {
          eventType: 'tripCreated',
          trip: newTrip,
          userId: self.id,
        });
      }

      // Clear draft after successful submission
      clearDraftTrip();

      toaster.create({
        title: 'Trip Published!',
        description: 'Your trip is now live and visible to other travelers.',
        type: 'success',
        duration: 5000,
      });

      onClose();
      router.push(`/trips/${newTrip.id}`);
    } catch (error: any) {
      console.error('Failed to create trip:', error);
      toaster.create({
        title: 'Failed to publish trip',
        description: error.message || 'Please try again later',
        type: 'error',
        duration: 5000,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDismiss = () => {
    onClose();
  };

  // Format date for display
  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return format(date, 'EEEE, MMMM d, yyyy');
    } catch {
      return dateStr;
    }
  };

  const formatTime = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return format(date, 'h:mm a');
    } catch {
      return 'N/A';
    }
  };

  return (
    <DialogComponent
      isOpen={isOpen}
      onOpenChange={(details) => !details.open && handleDismiss()}
      title="Complete Your Trip Draft"
      size="lg"
    >
      <VStack gap={4} align="stretch">
        <Text color={mutedColor} fontSize="sm">
          You have a draft trip saved. Review the details below and submit when ready.
        </Text>

        {/* Trip Summary */}
        <Box p={4} borderRadius="lg" bg={prefBg} borderWidth="1px" borderColor={borderColor}>
          {/* Origin & Destination */}
          <VStack gap={3} align="stretch">
            <Flex align="center" gap={2}>
              <Box w="8px" h="8px" borderRadius="full" bg="green.500" />
              <Text fontSize="sm" fontWeight="500">
                {draft.origin?.city || draft.origin?.address || 'Origin'}
              </Text>
            </Flex>
            <Box ml="3px" borderLeft="2px dashed" borderColor={mutedColor} h="12px" />
            <Flex align="center" gap={2}>
              <Box w="8px" h="8px" borderRadius="full" bg="red.500" />
              <Text fontSize="sm" fontWeight="500">
                {draft.destination?.city || draft.destination?.address || 'Destination'}
              </Text>
            </Flex>
          </VStack>
        </Box>

        {/* Trip Details */}
        <SimpleGrid columns={{ base: 1, md: 2 }} gap={4}>
          <Box p={4} borderRadius="lg" bg={prefBg} borderWidth="1px" borderColor={borderColor}>
            <HStack gap={2} mb={2}>
              <Calendar size={16} color={mutedColor} />
              <Text fontSize="xs" color={mutedColor} fontWeight="500">
                Date & Time
              </Text>
            </HStack>
            <Text fontSize="sm" fontWeight="600">
              {formatDate(draft.departureDate!)}
            </Text>
            <Text fontSize="xs" color={mutedColor}>
              {formatTime(draft.departureDate!)}
            </Text>
          </Box>

          <Box p={4} borderRadius="lg" bg={prefBg} borderWidth="1px" borderColor={borderColor}>
            <HStack gap={2} mb={2}>
              <Users size={16} color={mutedColor} />
              <Text fontSize="xs" color={mutedColor} fontWeight="500">
                Available Seats
              </Text>
            </HStack>
            <Text fontSize="sm" fontWeight="600">
              {draft.totalSeats || 3}
            </Text>
          </Box>

          <Box p={4} borderRadius="lg" bg={prefBg} borderWidth="1px" borderColor={borderColor}>
            <HStack gap={2} mb={2}>
              <DollarSign size={16} color={mutedColor} />
              <Text fontSize="xs" color={mutedColor} fontWeight="500">
                Price per Seat
              </Text>
            </HStack>
            <Text fontSize="sm" fontWeight="600">
              {formatPriceCompact(draft.pricePerSeat || 0, draft.currency || getCurrency())}
            </Text>
          </Box>

          {draft.description && (
            <Box p={4} borderRadius="lg" bg={prefBg} borderWidth="1px" borderColor={borderColor}>
              <Text fontSize="xs" color={mutedColor} fontWeight="500" mb={2}>
                Description
              </Text>
              <Text fontSize="sm">{draft.description}</Text>
            </Box>
          )}
        </SimpleGrid>

        {/* Preferences */}
        {(draft.smokingAllowed || draft.petsAllowed || draft.musicAllowed || draft.luggageSpace) && (
          <Box p={4} borderRadius="lg" bg={prefBg} borderWidth="1px" borderColor={borderColor}>
            <Text fontSize="xs" color={mutedColor} fontWeight="500" mb={2}>
              Preferences
            </Text>
            <HStack gap={2} flexWrap="wrap">
              {draft.smokingAllowed && <Badge colorPalette="orange">Smoking Allowed</Badge>}
              {draft.petsAllowed && <Badge colorPalette="purple">Pets Allowed</Badge>}
              {draft.musicAllowed && <Badge colorPalette="blue">Music Allowed</Badge>}
              {draft.luggageSpace && <Badge colorPalette="green">Luggage Space</Badge>}
            </HStack>
          </Box>
        )}
      </VStack>

      <MainFooter>
        <Flex gap={3} justify="flex-end" w="100%">
          <Button bg={mutedColor} color="white" px={4} onClick={handleDismiss} disabled={isSubmitting}>
            <X size={16} />
            <Text ml={2}>Dismiss</Text>
          </Button>
          <Button
            bg={accentColor}
            color="white"
            px={4}
            onClick={handleSubmit}
            loading={isSubmitting}
            disabled={isSubmitting}
            _hover={{ bg: accentColor }}
          >
            <Check size={16} />
            <Text ml={2}>Submit Trip</Text>
          </Button>
        </Flex>
      </MainFooter>
    </DialogComponent>
  );
}

