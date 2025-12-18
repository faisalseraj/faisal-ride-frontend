'use client';

import { useCallback, useEffect } from 'react';

import { useQueryClient } from '@tanstack/react-query';
import { useSelf } from './useSelf';
import { useSocketContext } from '../_context/SocketContext';

/**
 * Hook to handle trip and booking socket notifications
 */
export const useTripSocket = () => {
  const { socket } = useSocketContext();
  const queryClient = useQueryClient();
  const { self } = useSelf();

  // Join trip room when viewing a trip
  const joinTripRoom = useCallback(
    (tripId: string) => {
      if (socket && tripId) {
        console.log('🚗 [FRONTEND] Joining trip room:', tripId);
        socket.emit('joinTripRoom', { tripId });
        socket.emit('tripEvent', {
          eventType: 'subscribeTrip',
          tripId,
          userId: self?.id || '',
        });
      }
    },
    [socket, self?.id]
  );

  // Leave trip room
  const leaveTripRoom = useCallback(
    (tripId: string) => {
      if (socket && tripId) {
        console.log('🚗 [FRONTEND] Leaving trip room:', tripId);
        socket.emit('leaveTripRoom', { tripId });
        socket.emit('tripEvent', {
          eventType: 'unsubscribeTrip',
          tripId,
          userId: self?.id || '',
        });
      }
    },
    [socket, self?.id]
  );

  // Subscribe to booking updates for a trip
  const subscribeToBookingUpdates = useCallback(
    (tripId: string) => {
      if (socket && tripId) {
        console.log('🎫 [FRONTEND] Subscribing to booking updates for trip:', tripId);
        socket.emit('bookingEvent', {
          eventType: 'subscribeBooking',
          tripId,
          userId: self?.id || '',
        });
      }
    },
    [socket, self?.id]
  );

  // Unsubscribe from booking updates
  const unsubscribeFromBookingUpdates = useCallback(
    (tripId: string) => {
      if (socket && tripId) {
        console.log('🎫 [FRONTEND] Unsubscribing from booking updates for trip:', tripId);
        socket.emit('bookingEvent', {
          eventType: 'unsubscribeBooking',
          tripId,
          userId: self?.id || '',
        });
      }
    },
    [socket, self?.id]
  );

  // Set up socket listeners
  useEffect(() => {
    if (!socket || !self?.id) {
      console.log('🚗 [FRONTEND] Socket or user not available, skipping trip socket setup');
      return;
    }

    console.log('🚗 [FRONTEND] Setting up trip and booking socket listeners');

    // Trip notification listener
    const handleTripNotification = (data: any) => {
      console.log('🚗 [FRONTEND] Trip notification received:', data);
      const { eventType, tripId, trip } = data;

      // Invalidate trip queries to refetch updated data
      queryClient.invalidateQueries({ queryKey: ['trip', tripId] });
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      queryClient.invalidateQueries({ queryKey: ['myTrips'] });
      queryClient.invalidateQueries({ queryKey: ['myBookings'] });

      // Handle specific event types
      switch (eventType) {
        case 'tripCreated':
          console.log('🚗 [FRONTEND] New trip created:', tripId);
          // Could show a toast notification
          break;

        case 'tripUpdated':
          console.log('🚗 [FRONTEND] Trip updated:', tripId);
          // Could show a toast notification
          break;

        default:
          console.log('🚗 [FRONTEND] Unknown trip event type:', eventType);
      }
    };

    // Booking notification listener
    const handleBookingNotification = (data: any) => {
      console.log('🎫 [FRONTEND] Booking notification received:', data);
      const { eventType, tripId, trip, passengerId, driverId } = data;

      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['trip', tripId] });
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      queryClient.invalidateQueries({ queryKey: ['myTrips'] });
      queryClient.invalidateQueries({ queryKey: ['myBookings'] });

      // Handle specific event types
      switch (eventType) {
        case 'bookingCreated':
          console.log('🎫 [FRONTEND] New booking created:', { tripId, passengerId, driverId });
          // Show notification to driver if they're the current user
          if (driverId === self.id) {
            console.log('🎫 [FRONTEND] You have a new booking on your trip!');
          }
          // Show notification to passenger if they're the current user
          if (passengerId === self.id) {
            console.log('🎫 [FRONTEND] Your booking was confirmed!');
          }
          break;

        case 'bookingUpdated':
          console.log('🎫 [FRONTEND] Booking updated:', { tripId, passengerId, driverId });
          // Show notification to relevant users
          if (driverId === self.id || passengerId === self.id) {
            console.log('🎫 [FRONTEND] Your booking was updated!');
          }
          break;

        default:
          console.log('🎫 [FRONTEND] Unknown booking event type:', eventType);
      }
    };

    // Trip created/updated broadcast listeners (for trip discovery)
    const handleTripCreated = (data: any) => {
      console.log('🚗 [FRONTEND] Trip created broadcast received:', data);
      queryClient.invalidateQueries({ queryKey: ['trips'] });
    };

    const handleTripUpdated = (data: any) => {
      console.log('🚗 [FRONTEND] Trip updated broadcast received:', data);
      queryClient.invalidateQueries({ queryKey: ['trips'] });
    };

    // Error handlers
    const handleTripError = (error: any) => {
      console.error('❌ [FRONTEND] Trip socket error:', error);
    };

    const handleBookingError = (error: any) => {
      console.error('❌ [FRONTEND] Booking socket error:', error);
    };

    // Register listeners
    socket.on('tripNotification', handleTripNotification);
    socket.on('bookingNotification', handleBookingNotification);
    socket.on('tripCreated', handleTripCreated);
    socket.on('tripUpdated', handleTripUpdated);
    socket.on('tripError', handleTripError);
    socket.on('bookingError', handleBookingError);

    console.log('✅ [FRONTEND] Trip and booking socket listeners registered');

    // Cleanup
    return () => {
      console.log('🧹 [FRONTEND] Cleaning up trip and booking socket listeners');
      socket.off('tripNotification', handleTripNotification);
      socket.off('bookingNotification', handleBookingNotification);
      socket.off('tripCreated', handleTripCreated);
      socket.off('tripUpdated', handleTripUpdated);
      socket.off('tripError', handleTripError);
      socket.off('bookingError', handleBookingError);
    };
  }, [socket, self?.id, queryClient]);

  return {
    joinTripRoom,
    leaveTripRoom,
    subscribeToBookingUpdates,
    unsubscribeFromBookingUpdates,
  };
};

