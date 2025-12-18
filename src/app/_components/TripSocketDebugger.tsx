'use client';

import { Badge, Box, HStack, Heading, Text, VStack } from '@chakra-ui/react';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';

import { useSocketContext } from '../_context/SocketContext';
import { useTripSocket } from '../_hooks/useTripSocket';

interface TripSocketEvent {
  type: 'tripNotification' | 'bookingNotification' | 'tripCreated' | 'tripUpdated' | 'tripError' | 'bookingError';
  data: any;
  timestamp: Date;
}

export const TripSocketDebugger = () => {
  const { socket } = useSocketContext();
  const [events, setEvents] = useState<TripSocketEvent[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const { joinTripRoom, leaveTripRoom } = useTripSocket();

  useEffect(() => {
    if (!socket) return;

    const handleTripNotification = (data: any) => {
      console.log('🚗 [DEBUGGER] Trip notification:', data);
      setEvents((prev) => [
        {
          type: 'tripNotification',
          data,
          timestamp: new Date(),
        },
        ...prev.slice(0, 49), // Keep last 50 events
      ]);
    };

    const handleBookingNotification = (data: any) => {
      console.log('🎫 [DEBUGGER] Booking notification:', data);
      setEvents((prev) => [
        {
          type: 'bookingNotification',
          data,
          timestamp: new Date(),
        },
        ...prev.slice(0, 49),
      ]);
    };

    const handleTripCreated = (data: any) => {
      console.log('🚗 [DEBUGGER] Trip created broadcast:', data);
      setEvents((prev) => [
        {
          type: 'tripCreated',
          data,
          timestamp: new Date(),
        },
        ...prev.slice(0, 49),
      ]);
    };

    const handleTripUpdated = (data: any) => {
      console.log('🚗 [DEBUGGER] Trip updated broadcast:', data);
      setEvents((prev) => [
        {
          type: 'tripUpdated',
          data,
          timestamp: new Date(),
        },
        ...prev.slice(0, 49),
      ]);
    };

    const handleTripError = (error: any) => {
      console.error('❌ [DEBUGGER] Trip error:', error);
      setEvents((prev) => [
        {
          type: 'tripError',
          data: error,
          timestamp: new Date(),
        },
        ...prev.slice(0, 49),
      ]);
    };

    const handleBookingError = (error: any) => {
      console.error('❌ [DEBUGGER] Booking error:', error);
      setEvents((prev) => [
        {
          type: 'bookingError',
          data: error,
          timestamp: new Date(),
        },
        ...prev.slice(0, 49),
      ]);
    };

    socket.on('tripNotification', handleTripNotification);
    socket.on('bookingNotification', handleBookingNotification);
    socket.on('tripCreated', handleTripCreated);
    socket.on('tripUpdated', handleTripUpdated);
    socket.on('tripError', handleTripError);
    socket.on('bookingError', handleBookingError);

    return () => {
      socket.off('tripNotification', handleTripNotification);
      socket.off('bookingNotification', handleBookingNotification);
      socket.off('tripCreated', handleTripCreated);
      socket.off('tripUpdated', handleTripUpdated);
      socket.off('tripError', handleTripError);
      socket.off('bookingError', handleBookingError);
    };
  }, [socket]);

  const getEventColor = (type: string) => {
    switch (type) {
      case 'tripNotification':
        return 'blue';
      case 'bookingNotification':
        return 'green';
      case 'tripCreated':
        return 'teal';
      case 'tripUpdated':
        return 'orange';
      case 'tripError':
      case 'bookingError':
        return 'red';
      default:
        return 'gray';
    }
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'tripNotification':
        return '🚗';
      case 'bookingNotification':
        return '🎫';
      case 'tripCreated':
        return '✨';
      case 'tripUpdated':
        return '🔄';
      case 'tripError':
      case 'bookingError':
        return '❌';
      default:
        return '📡';
    }
  };

  if (!socket) {
    return null;
  }

  return (
    <Box
      position="fixed"
      bottom={4}
      right={4}
      bg="white"
      _dark={{ bg: 'gray.800' }}
      borderWidth="2px"
      borderColor="gray.300"
      borderRadius="lg"
      p={4}
      maxW="500px"
      maxH={isExpanded ? '600px' : '200px'}
      overflow="hidden"
      boxShadow="xl"
      zIndex={9999}
    >
      <VStack align="stretch" gap={2}>
        <HStack justify="space-between">
          <Heading size="sm">
            🚗 Trip Socket Debugger
            <Badge ml={2} colorPalette={socket.connected ? 'green' : 'red'}>
              {socket.connected ? 'Connected' : 'Disconnected'}
            </Badge>
          </Heading>
          <HStack>
            <Button size="xs" onClick={() => setEvents([])}>
              Clear
            </Button>
            <Button size="xs" onClick={() => setIsExpanded(!isExpanded)}>
              {isExpanded ? 'Collapse' : 'Expand'}
            </Button>
          </HStack>
        </HStack>

        <Text fontSize="xs" color="gray.600" _dark={{ color: 'gray.400' }}>
          Events: {events.length}
        </Text>

        {isExpanded && (
          <Box overflowY="auto" maxH="500px">
            <VStack align="stretch" gap={2}>
              {events.length === 0 ? (
                <Text fontSize="sm" color="gray.500" textAlign="center" py={4}>
                  No events yet. Create or update a trip to see socket events.
                </Text>
              ) : (
                events.map((event, index) => (
                  <Box
                    key={index}
                    p={2}
                    bg="gray.50"
                    _dark={{ bg: 'gray.700' }}
                    borderRadius="md"
                    borderLeftWidth="4px"
                    borderLeftColor={`${getEventColor(event.type)}.500`}
                  >
                    <HStack gap={2} mb={1}>
                      <Text fontSize="lg">{getEventIcon(event.type)}</Text>
                      <Badge colorPalette={getEventColor(event.type)}>{event.type}</Badge>
                      <Text fontSize="xs" color="gray.500">
                        {event.timestamp.toLocaleTimeString()}
                      </Text>
                    </HStack>
                    <Text fontSize="xs" fontFamily="mono" whiteSpace="pre-wrap" wordBreak="break-all">
                      {JSON.stringify(event.data, null, 2)}
                    </Text>
                  </Box>
                ))
              )}
            </VStack>
          </Box>
        )}
      </VStack>
    </Box>
  );
};

