'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSocketContext } from '../../_context/SocketContext';
import { useSelf } from '../../_hooks/useSelf';
import { TripBookingRequests } from './TripBookingRequests';
import { ITrip, IPassenger } from '../../_services/trips.service';
import { getUserById } from '../../_services/user.service';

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

export const BookingRequestManager = () => {
  const { socket } = useSocketContext();
  const { self } = useSelf();
  const [pendingRequests, setPendingRequests] = useState<BookingRequest[]>([]);
  const [processedRequests, setProcessedRequests] = useState<Set<string>>(new Set());

  // Fetch passenger user details for a request
  const fetchPassengerDetails = useCallback(async (passengerId: string) => {
    try {
      const user = await getUserById(passengerId);
      return user;
    } catch (error) {
      console.error('Error fetching passenger details:', error);
      return null;
    }
  }, []);

  // Fetch trip details for a request
  const fetchTripDetails = useCallback(async (tripId: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/trips/${tripId}`);
      if (response.ok) {
        return await response.json();
      }
    } catch (error) {
      console.error('Error fetching trip details:', error);
    }
    return null;
  }, []);

  // Handle booking notification from socket
  useEffect(() => {
    if (!socket || !self?.id) return;

    const handleBookingNotification = async (data: any) => {
      console.log('🎫 [BOOKING MANAGER] Booking notification received:', data);
      const { eventType, tripId, trip, passengerId, driverId } = data;

      // Only process booking requests for the current user if they're the driver
      if (eventType === 'bookingCreated' && driverId === self.id) {
        const requestKey = `${tripId}-${passengerId}`;
        
        // Skip if already processed
        if (processedRequests.has(requestKey)) {
          console.log('🎫 [BOOKING MANAGER] Request already processed, skipping:', requestKey);
          return;
        }

        // Fetch trip details if not provided
        let tripData = trip;
        if (!tripData) {
          tripData = await fetchTripDetails(tripId);
        }

        if (!tripData) {
          console.error('🎫 [BOOKING MANAGER] Could not fetch trip details');
          return;
        }

        // Find the passenger in the trip
        const passenger = (tripData.passengers || []).find(
          (p: any) => 
            (p.userId?._id || p.userId)?.toString() === passengerId?.toString() && 
            p.status === 'pending'
        );

        if (!passenger) {
          console.log('🎫 [BOOKING MANAGER] No pending passenger found');
          return;
        }

        // Fetch passenger user details
        const passengerUser = await fetchPassengerDetails(passengerId);

        // Add to pending requests
        setPendingRequests((prev) => {
          // Check if request already exists
          const exists = prev.some(
            (req) => req.tripId === tripId && 
            (req.passenger.userId?._id || req.passenger.userId)?.toString() === passengerId?.toString()
          );
          
          if (exists) {
            return prev;
          }

          return [
            ...prev,
            {
              tripId,
              trip: tripData,
              passenger: {
                ...passenger,
                userId: passenger.userId || passengerId,
              },
              passengerUser: passengerUser || undefined,
            },
          ];
        });
      }

      // Handle booking updates (accept/reject)
      if ((eventType === 'bookingUpdated' || eventType === 'bookingAccepted' || eventType === 'bookingRejected') && 
          (driverId === self.id || passengerId === self.id)) {
        const requestKey = `${tripId}-${passengerId}`;
        setProcessedRequests((prev) => new Set(prev).add(requestKey));
        
        // Remove from pending requests
        setPendingRequests((prev) =>
          prev.filter(
            (req) =>
              !(req.tripId === tripId &&
                (req.passenger.userId?._id || req.passenger.userId)?.toString() === passengerId?.toString())
          )
        );
      }
    };

    socket.on('bookingNotification', handleBookingNotification);

    return () => {
      socket.off('bookingNotification', handleBookingNotification);
    };
  }, [socket, self?.id, fetchPassengerDetails, fetchTripDetails, processedRequests]);

  const handleRequestHandled = useCallback((tripId: string, passengerId: string) => {
    const requestKey = `${tripId}-${passengerId}`;
    setProcessedRequests((prev) => new Set(prev).add(requestKey));
    
    setPendingRequests((prev) =>
      prev.filter(
        (req) =>
          !(req.tripId === tripId &&
            (req.passenger.userId?._id || req.passenger.userId)?.toString() === passengerId?.toString())
      )
    );
  }, []);

  if (pendingRequests.length === 0) {
    return null;
  }

  return (
    <TripBookingRequests
      requests={pendingRequests}
      onRequestHandled={handleRequestHandled}
    />
  );
};

