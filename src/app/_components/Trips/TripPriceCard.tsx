'use client';

import { Box, VStack, HStack, Text, Flex, Badge } from '@chakra-ui/react';
import { Button } from '@/components/ui/button';
import { Ticket, Check, Clock, X } from 'lucide-react';
import { ITrip, IPassenger } from '../../_services/trips.service';
import { formatPriceCompact, getCurrency } from '../../_utils/currency';
import { GradientCard } from '../Shared/GradientCard';
import { useColorModeValue } from '@/components/ui/color-mode';

interface TripPriceCardProps {
  trip: ITrip;
  isDriver: boolean;
  hasBooked: boolean;
  myBooking?: IPassenger;
  onBook: () => void;
  onCancelBooking: () => void;
  isCancelling?: boolean;
}

export const TripPriceCard = ({
  trip,
  isDriver,
  hasBooked,
  myBooking,
  onBook,
  onCancelBooking,
  isCancelling = false,
}: TripPriceCardProps) => {
  // Theme-aware colors
  const decorativeBg = useColorModeValue('white/10', 'white/5');
  const bookingConfirmedBg = useColorModeValue('white', 'gray.800');
  const bookingConfirmedBorder = useColorModeValue('green.300', 'green.600');
  const bookingConfirmedIconBg = useColorModeValue('green.100', 'green.900');
  const bookingConfirmedIconColor = useColorModeValue('green.600', 'green.300');
  const bookingConfirmedTitleColor = useColorModeValue('green.800', 'green.200');
  const bookingConfirmedTextColor = useColorModeValue('green.600', 'green.400');
  
  // Pending booking colors
  const bookingPendingBg = useColorModeValue('white', 'gray.800');
  const bookingPendingBorder = useColorModeValue('orange.300', 'orange.600');
  const bookingPendingIconBg = useColorModeValue('orange.100', 'orange.900');
  const bookingPendingIconColor = useColorModeValue('orange.600', 'orange.300');
  const bookingPendingTitleColor = useColorModeValue('orange.800', 'orange.200');
  const bookingPendingTextColor = useColorModeValue('orange.600', 'orange.400');
  
  // Cancelled/Rejected booking colors
  const bookingCancelledBg = useColorModeValue('white', 'gray.800');
  const bookingCancelledBorder = useColorModeValue('red.300', 'red.600');
  const bookingCancelledIconBg = useColorModeValue('red.100', 'red.900');
  const bookingCancelledIconColor = useColorModeValue('red.600', 'red.300');
  const bookingCancelledTitleColor = useColorModeValue('red.800', 'red.200');
  const bookingCancelledTextColor = useColorModeValue('red.600', 'red.400');
  
  const bookButtonBg = useColorModeValue('white', 'gray.800');
  const bookButtonColor = useColorModeValue('teal.600', 'teal.300');
  const bookButtonHoverBg = useColorModeValue('white', 'gray.700');
  const bookButtonActiveBg = useColorModeValue('gray.50', 'gray.600');
  const bookButtonShadow = useColorModeValue('0 12px 28px rgba(0, 0, 0, 0.2)', '0 12px 28px rgba(0, 0, 0, 0.4)');
  const disabledButtonBg = useColorModeValue('gray.300', 'gray.700');
  const disabledButtonColor = useColorModeValue('gray.500', 'gray.400');
  
  // Get booking status
  const bookingStatus = myBooking?.status;
  const isBookingActive = bookingStatus === 'confirmed' || bookingStatus === 'pending';
  const isBookingCancelled = bookingStatus === 'cancelled';
  const isBookingRejected = bookingStatus === 'rejected';
  const hasActiveBooking = hasBooked && myBooking && isBookingActive;
  const hasInactiveBooking = hasBooked && myBooking && (isBookingCancelled || isBookingRejected);

  return (
    <GradientCard gradient="teal" variant="solid">
      {/* Decorative elements */}
      <Box
        position="absolute"
        top={-20}
        right={-20}
        w="120px"
        h="120px"
        bg={decorativeBg}
        borderRadius="full"
        blur="xl"
      />
      <Box
        position="absolute"
        bottom={-30}
        left={-30}
        w="100px"
        h="100px"
        bg={decorativeBg}
        borderRadius="full"
        blur="xl"
      />
      
      <VStack gap={4} align="stretch" position="relative" zIndex={1}>
        <Box>
          <Text color={bookingConfirmedTitleColor} fontSize="sm" mb={1} fontWeight="600">
            Price per seat
          </Text>
          <Text fontSize="4xl" fontWeight="900" color={bookingConfirmedTitleColor} mb={1}>
            {formatPriceCompact(trip.pricePerSeat, trip.currency)}
          </Text>
          <Text as="span" fontSize="sm" color={bookingConfirmedTitleColor} fontWeight="500">
            {trip.currency || getCurrency()}
          </Text>
        </Box>

        {!isDriver && trip.status === 'scheduled' && (
          <>
            {hasActiveBooking && myBooking ? (
              <VStack gap={3}>
                {/* Booking Status Card - Only show for active bookings */}
                <Box 
                  p={4} 
                  borderRadius="xl" 
                  bg={
                    bookingStatus === 'pending'
                      ? bookingPendingBg
                      : bookingConfirmedBg
                  }
                  w="100%"
                  borderWidth="2px"
                  borderColor={
                    bookingStatus === 'pending'
                      ? bookingPendingBorder
                      : bookingConfirmedBorder
                  }
                  boxShadow={
                    bookingStatus === 'pending'
                      ? "0 4px 12px rgba(249, 115, 22, 0.2)"
                      : "0 4px 12px rgba(34, 197, 94, 0.2)"
                  }
                >
                  <Flex align="center" gap={3}>
                    <Box 
                      p={2} 
                      borderRadius="lg" 
                      bg={
                        bookingStatus === 'pending'
                          ? bookingPendingIconBg
                          : bookingConfirmedIconBg
                      }
                    >
                      {bookingStatus === 'pending' ? (
                        <Clock size={20} color={bookingPendingIconColor} />
                      ) : (
                        <Check size={20} color={bookingConfirmedIconColor} />
                      )}
                    </Box>
                    <Box flex={1}>
                      <Flex align="center" gap={2} mb={1}>
                        <Text 
                          color={
                            bookingStatus === 'pending'
                              ? bookingPendingTitleColor
                              : bookingConfirmedTitleColor
                          } 
                          fontWeight="700" 
                          fontSize="md"
                        >
                          {bookingStatus === 'pending'
                            ? 'Booking Pending'
                            : 'Booking Confirmed!'}
                        </Text>
                        <Badge 
                          colorPalette={
                            bookingStatus === 'pending'
                              ? 'orange'
                              : 'green'
                          }
                          size="sm"
                          textTransform="capitalize"
                        >
                          {bookingStatus}
                        </Badge>
                      </Flex>
                      <Text 
                        color={
                          bookingStatus === 'pending'
                            ? bookingPendingTextColor
                            : bookingConfirmedTextColor
                        } 
                        fontSize="sm" 
                        mt={0.5}
                      >
                        {bookingStatus === 'pending'
                          ? `Waiting for driver approval (${myBooking.seats} seat${myBooking.seats !== 1 ? 's' : ''})`
                          : `You've booked ${myBooking.seats} seat${myBooking.seats !== 1 ? 's' : ''}`}
                      </Text>
                    </Box>
                  </Flex>
                </Box>
                
                {/* Show Cancel Button only for active bookings */}
                <Button
                  w="100%"
                  variant="outline"
                  colorPalette="red"
                  onClick={onCancelBooking}
                  loading={isCancelling}
                  size="lg"
                  fontWeight="600"
                >
                  Cancel Booking
                </Button>
              </VStack>
            ) : hasInactiveBooking && myBooking ? (
              <VStack gap={3}>
                {/* Show cancelled/rejected booking info */}
                <Box 
                  p={4} 
                  borderRadius="xl" 
                  bg={bookingCancelledBg}
                  w="100%"
                  borderWidth="2px"
                  borderColor={bookingCancelledBorder}
                  boxShadow="0 4px 12px rgba(239, 68, 68, 0.2)"
                >
                  <Flex align="center" gap={3}>
                    <Box 
                      p={2} 
                      borderRadius="lg" 
                      bg={bookingCancelledIconBg}
                    >
                      <X size={20} color={bookingCancelledIconColor} />
                    </Box>
                    <Box flex={1}>
                      <Flex align="center" gap={2} mb={1}>
                        <Text 
                          color={bookingCancelledTitleColor} 
                          fontWeight="700" 
                          fontSize="md"
                        >
                          {isBookingCancelled 
                            ? 'Booking Cancelled' 
                            : 'Booking Rejected'}
                        </Text>
                        <Badge 
                          colorPalette="red"
                          size="sm"
                          textTransform="capitalize"
                        >
                          {bookingStatus}
                        </Badge>
                      </Flex>
                      <Text 
                        color={bookingCancelledTextColor} 
                        fontSize="sm" 
                        mt={0.5}
                      >
                        {isBookingCancelled 
                          ? `Your booking for ${myBooking.seats} seat${myBooking.seats !== 1 ? 's' : ''} was cancelled`
                          : `Your booking for ${myBooking.seats} seat${myBooking.seats !== 1 ? 's' : ''} was rejected`}
                      </Text>
                      {myBooking.cancellationReason && (
                        <Text fontSize="xs" color={bookingCancelledTextColor} mt={2} fontStyle="italic">
                          Reason: {myBooking.cancellationReason}
                        </Text>
                      )}
                      {myBooking.rejectionReason && (
                        <Text fontSize="xs" color={bookingCancelledTextColor} mt={2} fontStyle="italic">
                          Reason: {myBooking.rejectionReason}
                        </Text>
                      )}
                    </Box>
                  </Flex>
                </Box>
              </VStack>
            ) : null}
            
            {/* Show Book Now button if no active booking and seats available */}
            {!hasActiveBooking && trip.availableSeats > 0 ? (
              <Button
                w="100%"
                size="lg"
                bg={bookButtonBg}
                color={bookButtonColor}
                _hover={{
                  bg: bookButtonHoverBg,
                  transform: 'translateY(-3px)',
                  boxShadow: bookButtonShadow,
                }}
                _active={{
                  bg: bookButtonActiveBg,
                  transform: 'translateY(-1px)',
                }}
                boxShadow="0 6px 20px rgba(0, 0, 0, 0.15)"
                fontWeight="800"
                fontSize="lg"
                onClick={onBook}
                leftIcon={<Ticket size={20} />}
              >
                Book Now
              </Button>
            ) : !hasActiveBooking && trip.availableSeats === 0 ? (
              <Button 
                w="100%" 
                disabled
                bg={disabledButtonBg}
                color={disabledButtonColor}
                size="lg"
                fontWeight="600"
              >
                No Seats Available
              </Button>
            ) : null}
          </>
        )}
      </VStack>
    </GradientCard>
  );
};

