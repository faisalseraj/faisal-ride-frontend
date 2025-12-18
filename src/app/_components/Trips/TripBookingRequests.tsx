'use client';

import { Badge, Box, Flex, HStack, Heading, Spinner, Text, Textarea, VStack } from '@chakra-ui/react';
import { Check, Clock, DollarSign, MapPin, MessageSquare, Users, X } from 'lucide-react';
import { IPassenger, ITrip } from '../../_services/trips.service';
import { formatPriceCompact, getCurrency } from '@/app/_utils/currency';
import { useAcceptBooking, useRejectBooking } from '../../_hooks/useTripsQueries';
import { useEffect, useState } from 'react';

import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import DialogComponent from '@/components/Modal/DialogComponent';
import InputComponent from '@/components/Inputs/CustomInputField';
import { getUserById } from '../../_services/user.service';
import { useColorModeValue } from '@/components/ui/color-mode';

interface BookingRequest {
  tripId: string;
  trip: ITrip;
  passenger: IPassenger & { userId: any };
  passengerUser?: {
    firstName: string;
    lastName?: string;
    email?: string;
    phoneNumber?: string;
    image?: string;
  };
}

interface TripBookingRequestsProps {
  // Option 1: Provide trip to load requests from (manual viewing)
  trip?: ITrip;
  isOpen?: boolean;
  onClose?: () => void;
  
  // Option 2: Provide pre-loaded requests (socket-triggered)
  requests?: BookingRequest[];
  onRequestHandled?: (tripId: string, passengerId: string) => void;
}

export const TripBookingRequests = ({
  trip,
  isOpen: controlledIsOpen,
  onClose,
  requests: providedRequests,
  onRequestHandled,
}: TripBookingRequestsProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [rejectionReason, setRejectionReason] = useState('');
  const [requests, setRequests] = useState<BookingRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  
  const acceptBookingMutation = useAcceptBooking();
  const rejectBookingMutation = useRejectBooking();

  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const mutedColor = useColorModeValue('gray.600', 'gray.400');

  // Determine if we're in "trip mode" (manual) or "requests mode" (socket)
  const isTripMode = !!trip && !providedRequests;
  const isRequestsMode = !!providedRequests && !trip;

  // Determine isOpen state
  const isOpen = isTripMode
    ? controlledIsOpen ?? false
    : isRequestsMode
    ? internalIsOpen
    : false;

  // Load pending booking requests when trip is provided
  useEffect(() => {
    if (!isTripMode || !isOpen || !trip) return;

    const loadRequests = async () => {
      setLoading(true);
      const pendingPassengers = trip.passengers?.filter((p: any) => p.status === 'pending') || [];

      const requestsWithUsers = await Promise.all(
        pendingPassengers.map(async (passenger: any) => {
          const passengerId = passenger.userId?._id || passenger.userId;
          let passengerUser;
          try {
            passengerUser = await getUserById(passengerId);
          } catch (error) {
            console.error('Error fetching passenger:', error);
          }
          return {
            tripId: trip.id!,
            trip,
            passenger,
            passengerUser,
          };
        })
      );

      setRequests(requestsWithUsers as BookingRequest[]);
      setCurrentIndex(0);
      setLoading(false);
    };

    loadRequests();
  }, [isOpen, trip, isTripMode]);

  // Use provided requests when in requests mode
  useEffect(() => {
    if (isRequestsMode && providedRequests) {
      setRequests(providedRequests);
      setInternalIsOpen(providedRequests.length > 0);
      setCurrentIndex(0);
    }
  }, [providedRequests, isRequestsMode]);

  const currentRequest = requests[currentIndex];

  // Calculate time remaining
  const getTimeRemaining = (requestedAt?: Date | string) => {
    if (!requestedAt) return 'Unknown';
    const requested = new Date(requestedAt);
    const now = new Date();
    const elapsed = now.getTime() - requested.getTime();
    const remaining = 60 * 60 * 1000 - elapsed; // 1 hour in ms

    if (remaining <= 0) return 'Expired';
    const minutes = Math.floor(remaining / 60000);
    return `${minutes} minutes remaining`;
  };

  const handleAccept = async () => {
    if (!currentRequest) return;

    try {
      const passengerId = currentRequest.passenger.userId?._id || currentRequest.passenger.userId;
      await acceptBookingMutation.mutateAsync({
        tripId: currentRequest.tripId,
        passengerId,
      });

      // Call onRequestHandled if provided (requests mode)
      if (onRequestHandled) {
        onRequestHandled(currentRequest.tripId, passengerId);
      }

      // Remove from list
      setRequests((prev) => prev.filter((_, idx) => idx !== currentIndex));
      
      // Move to next request or close
      if (isRequestsMode) {
        if (currentIndex < requests.length - 1) {
          setCurrentIndex(currentIndex + 1);
        } else {
          setInternalIsOpen(false);
          onClose?.();
        }
      } else {
        // Trip mode: adjust index if needed
        if (currentIndex >= requests.length - 1 && currentIndex > 0) {
          setCurrentIndex(currentIndex - 1);
        }
      }
      
      setRejectionReason('');
    } catch (error) {
      console.error('Error accepting booking:', error);
    }
  };

  const handleReject = async () => {
    if (!currentRequest) return;

    try {
      const passengerId = currentRequest.passenger.userId?._id || currentRequest.passenger.userId;
      await rejectBookingMutation.mutateAsync({
        tripId: currentRequest.tripId,
        passengerId,
        reason: rejectionReason || undefined,
      });

      // Call onRequestHandled if provided (requests mode)
      if (onRequestHandled) {
        onRequestHandled(currentRequest.tripId, passengerId);
      }

      // Remove from list
      setRequests((prev) => prev.filter((_, idx) => idx !== currentIndex));
      setRejectionReason('');

      // Move to next request or close
      if (isRequestsMode) {
        if (currentIndex < requests.length - 1) {
          setCurrentIndex(currentIndex + 1);
        } else {
          setInternalIsOpen(false);
          onClose?.();
        }
      } else {
        // Trip mode: adjust index if needed
        if (currentIndex >= requests.length - 1 && currentIndex > 0) {
          setCurrentIndex(currentIndex - 1);
        }
      }
    } catch (error) {
      console.error('Error rejecting booking:', error);
    }
  };

  const handleNext = () => {
    if (currentIndex < requests.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setRejectionReason('');
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setRejectionReason('');
    }
  };

  const handleClose = () => {
    if (isRequestsMode) {
      setInternalIsOpen(false);
    }
    onClose?.();
    setRejectionReason('');
  };

  if (!isOpen) return null;

  return (
    <DialogComponent
      isOpen={isOpen}
      onOpenChange={(open) => {
        // if (!open) {
          handleClose();
        // }
      }}
      title={
        <HStack gap={2}>
          <Text>Booking Requests</Text>
          {requests.length > 0 && (
            <Badge colorPalette={isRequestsMode ? 'blue' : 'orange'}>
              {requests.length} {isRequestsMode ? '' : 'pending'}
            </Badge>
          )}
          {isRequestsMode && requests.length > 1 && (
            <Badge colorPalette="blue">
              {currentIndex + 1} of {requests.length}
            </Badge>
          )}
        </HStack>
      }
      size="lg"
    >
      {loading ? (
        <Flex justify="center" align="center" py={10}>
          <Spinner size="lg" />
        </Flex>
      ) : requests.length === 0 ? (
        <Box textAlign="center" py={10}>
          <Text color={mutedColor}>No pending booking requests</Text>
        </Box>
      ) : !currentRequest ? (
        <Box textAlign="center" py={10}>
          <Text color={mutedColor}>No requests to display</Text>
        </Box>
      ) : (
        <VStack align="stretch" gap={4}>
          {/* Passenger Info */}
          <Box p={4} bg={cardBg} borderRadius="lg" borderWidth="1px" borderColor={borderColor}>
            <HStack gap={3} mb={3}>
              <Avatar
                src={currentRequest.passengerUser?.image}
                name={`${currentRequest.passengerUser?.firstName} ${currentRequest.passengerUser?.lastName || ''}`}
                size="md"
              />
              <VStack align="start" gap={0} flex={1}>
                <Heading size="sm">
                  {currentRequest.passengerUser?.firstName} {currentRequest.passengerUser?.lastName}
                </Heading>
                <Text fontSize="sm" color={mutedColor}>
                  Wants to book {currentRequest.passenger.seats} {currentRequest.passenger.seats === 1 ? 'seat' : 'seats'}
                </Text>
              </VStack>
            </HStack>

            {/* Booking Details */}
            <VStack align="stretch" gap={2} mt={3}>
              <HStack>
                <Users size={16} color={mutedColor} />
                <Text fontSize="sm">
                  <strong>{currentRequest.passenger.seats}</strong> {currentRequest.passenger.seats === 1 ? 'seat' : 'seats'}
                </Text>
              </HStack>
              <HStack>
                <DollarSign size={16} color={mutedColor} />
                <Text fontSize="sm">
                  <strong>{formatPriceCompact(currentRequest.passenger.totalPrice, getCurrency())}</strong> total
                </Text>
              </HStack>
              {currentRequest.passenger.pickupNote && (
                <HStack align="start">
                  <MessageSquare size={16} color={mutedColor} style={{ marginTop: '2px' }} />
                  <VStack align="start" gap={0} flex={1}>
                    <Text fontSize="sm" fontWeight="medium">
                      Pickup Note:
                    </Text>
                    <Text fontSize="sm" color={mutedColor}>
                      {currentRequest.passenger.pickupNote}
                    </Text>
                  </VStack>
                </HStack>
              )}
              {currentRequest.passenger.pickupLocation && (
                <HStack align="start">
                  <MapPin size={16} color={mutedColor} style={{ marginTop: '2px' }} />
                  <VStack align="start" gap={0} flex={1}>
                    <Text fontSize="sm" fontWeight="medium">
                      Pickup Location:
                    </Text>
                    <Text fontSize="sm" color={mutedColor}>
                      {currentRequest.passenger.pickupLocation.address}
                    </Text>
                  </VStack>
                </HStack>
              )}
              <HStack>
                <Clock size={16} color={mutedColor} />
                <Text
                  fontSize="sm"
                  color={getTimeRemaining(currentRequest.passenger.requestedAt) === 'Expired' ? 'red.500' : mutedColor}
                >
                  {getTimeRemaining(currentRequest.passenger.requestedAt)}
                </Text>
              </HStack>
            </VStack>
          </Box>

          {/* Rejection Reason Input */}
          <Box>
            <InputComponent type="textarea" label="Rejection Reason (Optional)" value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} placeholder="Let the passenger know why you're rejecting..." />
          </Box>

          {/* Navigation for multiple requests */}
          {requests.length > 1 && (
            <HStack justify="space-between">
              <Button variant="ghost" size="sm" onClick={handlePrevious} disabled={currentIndex === 0}>
                Previous
              </Button>
              <Text fontSize="sm" color={mutedColor}>
                Request {currentIndex + 1} of {requests.length}
              </Text>
              <Button variant="ghost" size="sm" onClick={handleNext} disabled={currentIndex === requests.length - 1}>
                Next
              </Button>
            </HStack>
          )}

          {/* Actions */}
          <HStack gap={2}>
            <Button
              variant="outline"
              colorPalette="red"
              flex={1}
              onClick={handleReject}
              loading={rejectBookingMutation.isPending}
            >
              <X size={18} /> Reject
            </Button>
            <Button
              variant="solid"
              colorPalette="teal"
              flex={1}
              onClick={handleAccept}
              loading={acceptBookingMutation.isPending}
            >
              <Check size={18} /> Accept
            </Button>
          </HStack>
        </VStack>
      )}
    </DialogComponent>
  );
};
