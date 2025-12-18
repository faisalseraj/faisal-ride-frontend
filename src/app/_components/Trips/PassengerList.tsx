'use client';

import { Box, VStack, Flex, HStack, Text, Avatar, Badge } from '@chakra-ui/react';
import { Users } from 'lucide-react';
import { ITrip } from '../../_services/trips.service';
import { GradientCard } from '../Shared/GradientCard';
import { StatusBadge } from '../Shared/StatusBadge';

interface PassengerListProps {
  trip: ITrip;
}

export const PassengerList = ({ trip }: PassengerListProps) => {
  if (!trip.passengers || trip.passengers.length === 0) {
    return null;
  }

  return (
    <GradientCard gradient="teal" variant="subtle">
      <HStack mb={5}>
        <Text fontSize="md" fontWeight="800" color="teal.700 dark:teal-300">
          Passengers ({trip.passengers.length})
        </Text>
      </HStack>
      <VStack gap={3} align="stretch">
        {trip.passengers.map((passenger, index) => {
          const passengerUser = typeof passenger.userId === 'object' ? passenger.userId : null;
          const passengerName = passengerUser 
            ? `${passengerUser.firstName} ${passengerUser.lastName || ''}`.trim()
            : 'Passenger';
          
          const statusColor = passenger.status === 'confirmed' 
            ? { bg: 'green.100 dark:bg-green-900/40', color: 'green.700 dark:green-300', border: 'green.300 dark:green-700' }
            : passenger.status === 'pending'
            ? { bg: 'orange.100 dark:bg-orange-900/40', color: 'orange.700 dark:orange-300', border: 'orange.300 dark:orange-700' }
            : { bg: 'gray.100 dark:bg-gray-700', color: 'gray.700 dark:gray-300', border: 'gray.300 dark:gray-600' };
          
          return (
            <Flex 
              key={index} 
              justify="space-between" 
              align="center" 
              p={4} 
              borderRadius="xl" 
              bg="white/80 dark:bg-gray-700/80"
              borderWidth="1px"
              borderColor={statusColor.border}
              boxShadow="0 2px 8px rgba(0,0,0,0.05)"
              _hover={{ transform: 'translateX(4px)', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              transition="all 0.2s"
            >
              <HStack gap={4}>
                <Avatar.Root size="md" boxShadow="0 2px 8px rgba(0,0,0,0.15)">
                  <Avatar.Image src={passengerUser?.image} />
                  <Avatar.Fallback bg="gradient-to-br from-teal-400 to-cyan-500" color="white" fontWeight="700">
                    {passengerName.charAt(0).toUpperCase()}
                  </Avatar.Fallback>
                </Avatar.Root>
                <Box>
                  <Text fontWeight="700" fontSize="md" mb={1}>
                    {passengerName}
                  </Text>
                  <HStack gap={2}>
                    <Badge 
                      px={2} 
                      py={1} 
                      borderRadius="md" 
                      bg="blue.100 dark:bg-blue-900/40" 
                      color="blue.700 dark:blue-300"
                      fontWeight="600"
                    >
                      <Users size={12} style={{ display: 'inline', marginRight: '4px' }} />
                      {passenger.seats} seat{passenger.seats > 1 ? 's' : ''}
                    </Badge>
                    <Text fontSize="xs" color="gray.600 dark:gray-400">
                      Booked {new Date(passenger.bookedAt).toLocaleDateString()}
                    </Text>
                  </HStack>
                </Box>
              </HStack>
              <StatusBadge 
                status={passenger.status as any}
                px={3}
                py={1.5}
                borderRadius="full"
                bg={statusColor.bg}
                color={statusColor.color}
                borderWidth="1px"
                borderColor={statusColor.border}
              />
            </Flex>
          );
        })}
      </VStack>
    </GradientCard>
  );
};

