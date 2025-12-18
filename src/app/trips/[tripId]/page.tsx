'use client';

import {
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';
import { Box, Flex, Grid, HStack, Heading, Spinner, Text, VStack } from '@chakra-ui/react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { useBookTrip, useCancelBooking, useCompleteTrip, useDeleteTrip, useTripById } from '../../_hooks/useTripsQueries';
import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';

import { BookTripDTO } from '../../_services/trips.service';
import {
  BookingModal,
  TripRouteCard,
  TripDetailsGrid,
  TripPreferencesCard,
  TripPriceCard,
  DriverCard,
  DriverActionsCard,
  PassengerList,
  TripBookingRequests,
  TripChat,
} from '../../_components/Trips';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import ThemeToggle from '@/app/_components/ThemeToggle';
import { getCookie } from 'cookies-next/client';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useSelf } from '../../_hooks/useSelf';
import { useTripSocket } from '../../_hooks/useTripSocket';
import { ConfirmationDialog } from '@/app/_components/Shared/Confirmation';
import { getBookingDraft, clearBookingDraft, BookingDraft } from '../../_utils/processDraftBookings';
import { toaster } from '@/components/ui/toaster';


export default function TripDetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const tripId = params?.tripId as string;

  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const mutedColor = useColorModeValue('gray.600', 'gray.400');
  const sectionBg = useColorModeValue('gray.50', 'gray.700');

  const { data: trip, isLoading, error } = useTripById(tripId);
  const { self } = useSelf();
  const bookTripMutation = useBookTrip();
  const cancelBookingMutation = useCancelBooking();
  const deleteTripMutation = useDeleteTrip();
  const completeTripMutation = useCompleteTrip();

  // Socket integration for trip and booking notifications
  const { joinTripRoom, leaveTripRoom, subscribeToBookingUpdates } = useTripSocket();

  // Join trip room when trip is loaded
  useEffect(() => {
    if (tripId && trip) {
      console.log('🚗 [TRIP PAGE] Joining trip room:', tripId);
      joinTripRoom(tripId);
      subscribeToBookingUpdates(tripId);
    }

    return () => {
      if (tripId) {
        console.log('🚗 [TRIP PAGE] Leaving trip room:', tripId);
        leaveTripRoom(tripId);
      }
    };
  }, [tripId, trip, joinTripRoom, leaveTripRoom, subscribeToBookingUpdates]);

  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isBookingErrorDialogOpen, setIsBookingErrorDialogOpen] = useState(false);
  const [bookingError, setBookingError] = useState<{ reason: string; message: string } | null>(null);
  const [idToken, setIdToken] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [isBookingRequestsOpen, setIsBookingRequestsOpen] = useState(false);
  const [isTripChatOpen, setIsTripChatOpen] = useState(false);
  const [isCancelBookingConfirmOpen, setIsCancelBookingConfirmOpen] = useState(false);
  const [isCancelTripConfirmOpen, setIsCancelTripConfirmOpen] = useState(false);
  const [isCompleteTripConfirmOpen, setIsCompleteTripConfirmOpen] = useState(false);
  const [isPendingBookingConfirmOpen, setIsPendingBookingConfirmOpen] = useState(false);
  const [pendingBookingDraft, setPendingBookingDraft] = useState<BookingDraft | null>(null);
  const hasProcessedError = useRef(false);
  const hasProcessedPendingBooking = useRef(false);

  // Set mounted state and idToken on client side only to prevent hydration mismatch
  useEffect(() => {
    setIsMounted(true);
    setIdToken(getCookie('token') as any);
  }, []);

  // Check for booking errors from authentication flow
  useEffect(() => {
    // Only process on client side after mount
    if (!isMounted) return;
    
    // Prevent re-processing if we've already handled the error
    if (hasProcessedError.current) return;

    const bookingErrorParam = searchParams?.get('bookingError');
    const storedError = sessionStorage.getItem('booking_error');
    
    if (bookingErrorParam === 'noSeats' || storedError) {
      hasProcessedError.current = true; // Mark as processed immediately
      
      try {
        const errorData = storedError ? JSON.parse(storedError) : {
          reason: 'no_seats',
          message: 'This trip is now full. All seats have been booked.',
        };
        
        setBookingError(errorData);
        setIsBookingErrorDialogOpen(true);
        
        // Clear sessionStorage and URL param
        sessionStorage.removeItem('booking_error');
        // Remove query param from URL using router to avoid re-renders
        if (bookingErrorParam) {
          const params = new URLSearchParams(searchParams.toString());
          params.delete('bookingError');
          const newUrl = params.toString() ? `${window.location.pathname}?${params.toString()}` : window.location.pathname;
          router.replace(newUrl, { scroll: false });
        }
      } catch (e) {
        console.error('Failed to parse booking error:', e);
        hasProcessedError.current = false; // Reset on error
      }
    }
  }, [searchParams, router, isMounted]);

  // Check for pending booking draft after authentication
  useEffect(() => {
    // Only process on client side after mount and when trip is loaded
    if (!isMounted || !trip) return;
    
    // Prevent re-processing if we've already handled the pending booking
    if (hasProcessedPendingBooking.current) return;

    const pendingBookingParam = searchParams?.get('pendingBooking');
    const storedDraft = sessionStorage.getItem('pending_booking_draft');
    
    // Check if this trip matches the draft booking
    if ((pendingBookingParam === 'true' || storedDraft) && trip.id === tripId) {
      try {
        const draftData = storedDraft ? JSON.parse(storedDraft) : getBookingDraft();
        
        // Verify the draft is for this trip
        if (draftData && draftData.tripId === tripId) {
          hasProcessedPendingBooking.current = true; // Mark as processed immediately
          
          setPendingBookingDraft(draftData);
          setIsPendingBookingConfirmOpen(true);
          
          // Clear sessionStorage and URL param
          sessionStorage.removeItem('pending_booking_draft');
          // Remove query param from URL
          if (pendingBookingParam) {
            const params = new URLSearchParams(searchParams.toString());
            params.delete('pendingBooking');
            const newUrl = params.toString() ? `${window.location.pathname}?${params.toString()}` : window.location.pathname;
            router.replace(newUrl, { scroll: false });
          }
        }
      } catch (e) {
        console.error('Failed to parse pending booking draft:', e);
        hasProcessedPendingBooking.current = false; // Reset on error
        clearBookingDraft();
      }
    }
  }, [searchParams, router, isMounted, trip, tripId]);

  if (isLoading) {
    return (
      <Flex justify="center" align="center" minH="60vh">
        <Spinner size="xl" color="teal.500" />
      </Flex>
    );
  }

  if (error || !trip) {
    return (
      <Box textAlign="center" py={20}>
        <AlertCircle size={48} color="red" style={{ margin: '0 auto 16px' }} />
        <Heading size="md" mb={2}>
          Trip not found
        </Heading>
        <Text color={mutedColor} mb={4}>
          This trip may have been cancelled or doesn't exist.
        </Text>
        <Link href="/trips">
          <Button colorPalette="teal">Browse Trips</Button>
        </Link>
      </Box>
    );
  }

  // Get driver info
  const driver = typeof trip.driverId === 'object' ? trip.driverId : null;
  const driverName = driver ? `${driver.firstName} ${driver.lastName || ''}`.trim() : 'Unknown Driver';
  const driverImage = driver?.image;
  const driverRating = driver?.avgRating;
  const driverTotalRides = driver?.totalRides;
  const driverEmail = driver?.email;
  const driverPhone = driver?.phoneNumber;

  // Check if current user is the driver
  const isDriver = self?.id === (driver?.id || trip.driverId);
  // Get pending booking requests for driver
  const pendingBookings = trip.passengers?.filter((p: any) => p.status === 'pending') || [];
  // Check if current user has already booked
  const myBooking = trip.passengers?.find(
    (p) => p.userId === self?.id || (typeof p.userId === 'object' && (p.userId as any)?.id === self?._id)
  );
  const hasBooked = !!myBooking;


  const handleBook = (bookingData: BookTripDTO) => {
    bookTripMutation.mutate(
      { tripId: trip.id!, bookingData },
      {
        onSuccess: () => {
          setIsBookingModalOpen(false);
        },
      }
    );
  };

  const handleCancelBooking = () => {
    setIsCancelBookingConfirmOpen(true);
  };

  const confirmCancelBooking = () => {
    cancelBookingMutation.mutate({ tripId: trip.id! });
    setIsCancelBookingConfirmOpen(false);
  };

  const handleCancelTrip = () => {
    setIsCancelTripConfirmOpen(true);
  };

  const confirmCancelTrip = () => {
    deleteTripMutation.mutate(trip.id!, {
      onSuccess: () => {
        router.push('/my-trips');
      },
    });
    setIsCancelTripConfirmOpen(false);
  };

  const handleCompleteTrip = () => {
    setIsCompleteTripConfirmOpen(true);
  };

  const confirmCompleteTrip = () => {
    completeTripMutation.mutate(trip.id!);
    setIsCompleteTripConfirmOpen(false);
  };

  const handleConfirmPendingBooking = () => {
    if (!pendingBookingDraft) return;
    
    bookTripMutation.mutate(
      { tripId: trip.id!, bookingData: pendingBookingDraft.bookingData },
      {
        onSuccess: () => {
          clearBookingDraft();
          setPendingBookingDraft(null);
          setIsPendingBookingConfirmOpen(false);
          toaster.create({
            title: 'Booking Confirmed!',
            description: `You've successfully booked ${pendingBookingDraft.bookingData.seats} seat${pendingBookingDraft.bookingData.seats > 1 ? 's' : ''} on this trip.`,
            type: 'success',
            duration: 5000,
          });
        },
        onError: (error: any) => {
          toaster.create({
            title: 'Booking Failed',
            description: error?.message || 'Unable to confirm your booking. Please try again.',
            type: 'error',
            duration: 5000,
          });
        },
      }
    );
  };

  const handleCancelPendingBooking = () => {
    clearBookingDraft();
    setPendingBookingDraft(null);
    setIsPendingBookingConfirmOpen(false);
    toaster.create({
      title: 'Booking Cancelled',
      description: 'You can book this trip anytime from the trip page.',
      type: 'info',
      duration: 3000,
    });
  };

  return (
    <Box maxW="1200px" mx="auto">
      {/* Back Button */}
      <HStack justify="space-between" mx={4}>
        <Link href="/trips">
          <Button variant="ghost" mb={4}>
            <ArrowLeft size={18} />
            Back to Trips
          </Button>
        </Link>
        {isMounted && !idToken ? <ThemeToggle /> : null}
      </HStack>

      <Grid templateColumns={{ base: '1fr', lg: '2fr 1fr' }} gap={6}>
        {/* Main Content */}
        <VStack gap={6} align="stretch">
          {/* Route Card */}
          <TripRouteCard 
            trip={trip}
            onShare={() => {
              // TODO: Implement share functionality
              console.log('Share trip');
            }}
            onFavorite={() => {
              // TODO: Implement favorite functionality
              console.log('Favorite trip');
            }}
          />

          {/* Trip Details Grid */}
          <TripDetailsGrid trip={trip} />

          {/* Preferences */}
          <TripPreferencesCard trip={trip} />

          {/* Description */}
          {trip.description && (
            <Box bg={cardBg} borderRadius="xl" borderWidth="1px" borderColor={borderColor} p={6}>
              <Heading size="sm" mb={3}>
                About This Trip
              </Heading>
              <Text color={mutedColor}>{trip.description}</Text>
            </Box>
          )}

          {/* Passengers (visible to driver) */}
          {isDriver && <PassengerList trip={trip} />}
        </VStack>

        {/* Sidebar */}
        <VStack gap={6} align="stretch">
          {/* Price Card */}
          <TripPriceCard
            trip={trip}
            isDriver={isDriver}
            hasBooked={hasBooked}
            myBooking={myBooking}
            onBook={() => setIsBookingModalOpen(true)}
            onCancelBooking={handleCancelBooking}
            isCancelling={cancelBookingMutation.isPending}
          />

          {/* Driver Actions */}
          {isDriver && (
            <DriverActionsCard
              trip={trip}
              onCompleteTrip={handleCompleteTrip}
              onCancelTrip={handleCancelTrip}
              isCompleting={completeTripMutation.isPending}
              isCancelling={deleteTripMutation.isPending}
            />
          )}

          {/* Driver Card */}
          <DriverCard
            trip={trip}
            isDriver={isDriver}
            pendingBookingsCount={pendingBookings.length}
            onMessage={() => setIsTripChatOpen(true)}
            onViewRequests={() => setIsBookingRequestsOpen(true)}
          />
        </VStack>
      </Grid>

      {/* Booking Modal */}
      {trip && (
        <BookingModal
          trip={trip}
          isOpen={isBookingModalOpen}
          onClose={() => setIsBookingModalOpen(false)}
          onBook={handleBook}
          isLoading={bookTripMutation.isPending}
        />
      )}

      {/* Booking Requests Dialog */}
      {trip && isBookingRequestsOpen && (
        <TripBookingRequests
          trip={trip}
          isOpen={isBookingRequestsOpen}
          onClose={() => setIsBookingRequestsOpen(false)}
        />
      )}

      {/* Trip Chat Dialog */}
      {trip && isTripChatOpen && (
        <TripChat
          trip={trip}
          isOpen={isTripChatOpen}
          onClose={() => setIsTripChatOpen(false)}
        />
      )}

      {/* Booking Error Dialog */}
      <DialogComponent
        isOpen={isBookingErrorDialogOpen}
        onOpenChange={(details) => setIsBookingErrorDialogOpen(details.open)}
        title="Booking Not Confirmed"
        size="md"
      >
        <VStack gap={4} align="stretch">
          <Box textAlign="center">
            <AlertCircle size={48} color="red" style={{ margin: '0 auto 16px' }} />
            <Text fontSize="lg" fontWeight="600" mb={2}>
              {bookingError?.message || 'This trip no longer has enough seats available.'}
            </Text>
            <Text color={mutedColor}>
              Please look for another trip that matches your needs.
            </Text>
          </Box>
        </VStack>
        
        <MainFooter>
          <Flex gap={3} justify="flex-end" w="100%">
            <Button
              variant="ghost"
              onClick={() => {
                setIsBookingErrorDialogOpen(false);
                router.push('/trips');
              }}
            >
              Browse Other Trips
            </Button>
            <Button
              bg="teal.500"
              color="white"
              _hover={{ bg: 'teal.600' }}
              onClick={() => setIsBookingErrorDialogOpen(false)}
            >
              OK
            </Button>
          </Flex>
        </MainFooter>
      </DialogComponent>

      {/* Cancel Booking Confirmation */}
      {isCancelBookingConfirmOpen && (
        <ConfirmationDialog
          title="Cancel Booking"
          onConfirm={confirmCancelBooking}
          onReject={() => setIsCancelBookingConfirmOpen(false)}
          onHide={() => setIsCancelBookingConfirmOpen(false)}
          confirmText="Yes, Cancel Booking"
          rejectText="Keep Booking"
          isLoading={cancelBookingMutation.isPending}
        >
          <Text>
            Are you sure you want to cancel your booking? This action cannot be undone.
          </Text>
        </ConfirmationDialog>
      )}

      {/* Cancel Trip Confirmation */}
      {isCancelTripConfirmOpen && (
        <ConfirmationDialog
          title="Cancel Trip"
          onConfirm={confirmCancelTrip}
          onReject={() => setIsCancelTripConfirmOpen(false)}
          onHide={() => setIsCancelTripConfirmOpen(false)}
          confirmText="Yes, Cancel Trip"
          rejectText="Keep Trip"
          isLoading={deleteTripMutation.isPending}
        >
          <Text>
            Are you sure you want to cancel this trip? All bookings will be cancelled and passengers will be notified.
          </Text>
        </ConfirmationDialog>
      )}

      {/* Complete Trip Confirmation */}
      {isCompleteTripConfirmOpen && (
        <ConfirmationDialog
          title="Complete Trip"
          onConfirm={confirmCompleteTrip}
          onReject={() => setIsCompleteTripConfirmOpen(false)}
          onHide={() => setIsCompleteTripConfirmOpen(false)}
          confirmText="Yes, Mark Complete"
          rejectText="Cancel"
          isLoading={completeTripMutation.isPending}
        >
          <Text>
            Mark this trip as completed? This will finalize the trip and update passenger records.
          </Text>
        </ConfirmationDialog>
      )}

      {/* Pending Booking Confirmation Dialog */}
      {isPendingBookingConfirmOpen && pendingBookingDraft && (
        <DialogComponent
          isOpen={isPendingBookingConfirmOpen}
          onOpenChange={(details) => setIsPendingBookingConfirmOpen(details.open)}
          title="Confirm Your Booking"
          size="md"
        >
          <VStack gap={4} align="stretch">
            <Box>
              <Text fontSize="md" mb={3}>
                You started booking this trip before signing up. Please confirm your booking details:
              </Text>
              <VStack align="stretch" gap={2} bg={sectionBg} p={4} borderRadius="md">
                <HStack justify="space-between">
                  <Text fontWeight="600">Seats:</Text>
                  <Text>{pendingBookingDraft.bookingData.seats}</Text>
                </HStack>
                {pendingBookingDraft.bookingData.pickupLocation && (
                  <HStack justify="space-between" align="start">
                    <Text fontWeight="600">Pickup:</Text>
                    <Text textAlign="right" flex="1">{pendingBookingDraft.bookingData.pickupLocation.address}</Text>
                  </HStack>
                )}
                {pendingBookingDraft.bookingData.dropoffLocation && (
                  <HStack justify="space-between" align="start">
                    <Text fontWeight="600">Dropoff:</Text>
                    <Text textAlign="right" flex="1">{pendingBookingDraft.bookingData.dropoffLocation.address}</Text>
                  </HStack>
                )}
                {pendingBookingDraft.bookingData.pickupNote && (
                  <HStack justify="space-between" align="start">
                    <Text fontWeight="600">Note:</Text>
                    <Text textAlign="right" flex="1">{pendingBookingDraft.bookingData.pickupNote}</Text>
                  </HStack>
                )}
                <HStack justify="space-between" mt={2} pt={2} borderTop="1px" borderColor={borderColor}>
                  <Text fontWeight="600">Total Price:</Text>
                  <Text fontWeight="600" color="teal.500">
                    ${((pendingBookingDraft.bookingData.seats || 1) * (trip.pricePerSeat || 0)).toFixed(2)}
                  </Text>
                </HStack>
              </VStack>
            </Box>
          </VStack>
          
          <MainFooter>
            <Flex gap={3} justify="flex-end" w="100%">
              <Button
                variant="ghost"
                onClick={handleCancelPendingBooking}
                disabled={bookTripMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                bg="teal.500"
                color="white"
                _hover={{ bg: 'teal.600' }}
                onClick={handleConfirmPendingBooking}
                isLoading={bookTripMutation.isPending}
                loadingText="Confirming..."
              >
                Confirm Booking
              </Button>
            </Flex>
          </MainFooter>
        </DialogComponent>
      )}
    </Box>
  );
}
