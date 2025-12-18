'use client';

import { Box, Flex, HStack, Text, VStack, Avatar, Badge } from '@chakra-ui/react';
import { Button } from '@/components/ui/button';
import { Phone, Mail, MessageCircle, Bell, Star } from 'lucide-react';
import { ITrip } from '../../_services/trips.service';
import { GradientCard } from '../Shared/GradientCard';

interface DriverCardProps {
  trip: ITrip;
  isDriver: boolean;
  pendingBookingsCount: number;
  onCall?: () => void;
  onEmail?: () => void;
  onMessage?: () => void;
  onViewRequests?: () => void;
}

export const DriverCard = ({
  trip,
  isDriver,
  pendingBookingsCount,
  onCall,
  onEmail,
  onMessage,
  onViewRequests,
}: DriverCardProps) => {
  const driver = typeof trip.driverId === 'object' ? trip.driverId : null;
  const driverName = driver ? `${driver.firstName} ${driver.lastName || ''}`.trim() : 'Unknown Driver';
  const driverImage = driver?.image;
  const driverRating = driver?.avgRating;
  const driverTotalRides = driver?.totalRides;
  const driverEmail = driver?.email;
  const driverPhone = driver?.phoneNumber;

  return (
    <GradientCard gradient="purple" variant="subtle">
      <HStack mb={5}>
        <Text fontSize="md" fontWeight="800" color="purple.700 dark:purple-300">
          Driver
        </Text>
      </HStack>
      <Flex align="center" gap={4} mb={5} p={3} borderRadius="xl" bg="white/60 dark:bg-gray-700/60" backdropFilter="blur(10px)">
        <Avatar.Root size="xl" boxShadow="0 4px 12px rgba(168, 85, 247, 0.3)" borderWidth="3px" borderColor="purple.300 dark:purple-600">
          <Avatar.Image src={driverImage} />
          <Avatar.Fallback bg="gradient-to-br from-purple-400 to-pink-500" color="white" fontWeight="800" fontSize="xl">
            {driverName.charAt(0).toUpperCase()}
          </Avatar.Fallback>
        </Avatar.Root>
        <Box flex={1}>
          <Text fontWeight="800" fontSize="lg" color="purple.900 dark:purple-100" mb={1}>
            {driverName}
          </Text>
          {driverRating && (
            <HStack gap={2}>
              <HStack gap={1} px={2} py={1} borderRadius="md" bg="amber.100 dark:bg-amber-900/40">
                <Star size={16} fill="gold" color="gold" />
                <Text fontSize="sm" fontWeight="700" color="amber.800 dark:amber-200">
                  {driverRating.toFixed(1)}
                </Text>
              </HStack>
              {driverTotalRides && (
                <Badge px={2} py={1} borderRadius="md" bg="blue.100 dark:bg-blue-900/40" color="blue.700 dark:blue-300" fontWeight="600">
                  {driverTotalRides} rides
                </Badge>
              )}
            </HStack>
          )}
        </Box>
      </Flex>

      {!isDriver && (
        <VStack gap={2} align="stretch">
          {driverPhone && (
            <Button
              w="100%"
              variant="outline"
              colorPalette="teal"
              onClick={() => {
                if (onCall) onCall();
                else window.open(`tel:${driverPhone}`, '_self');
              }}
              leftIcon={<Phone size={16} />}
            >
              Call Driver
            </Button>
          )}
          {driverEmail && (
            <Button
              w="100%"
              variant="outline"
              colorPalette="teal"
              onClick={() => {
                if (onEmail) onEmail();
                else window.open(`mailto:${driverEmail}`, '_self');
              }}
              leftIcon={<Mail size={16} />}
            >
              Email Driver
            </Button>
          )}
          <Button 
            w="100%" 
            variant="outline" 
            colorPalette="teal"
            onClick={onMessage}
            leftIcon={<MessageCircle size={16} />}
          >
            Message Driver
          </Button>
        </VStack>
      )}

      {isDriver && pendingBookingsCount > 0 && (
        <Button
          w="100%"
          variant="solid"
          colorPalette="orange"
          onClick={onViewRequests}
          leftIcon={<Bell size={16} />}
        >
          View Booking Requests ({pendingBookingsCount})
        </Button>
      )}
    </GradientCard>
  );
};

