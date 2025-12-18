/**
 * Faisal Ride - Trips Query Hooks
 * React Query hooks for trip management
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  searchTrips,
  getMyTrips,
  getMyBookings,
  getTripById,
  createTrip,
  updateTrip,
  deleteTrip,
  bookTrip,
  cancelBooking,
  acceptBooking,
  rejectBooking,
  completeTrip,
  type ITrip,
  type CreateTripDTO,
  type UpdateTripDTO,
  type BookTripDTO,
  type SearchTripsQuery,
} from '../_services/trips.service';
import { toaster } from '@/components/ui/toaster';

// Query keys
export const tripKeys = {
  all: ['trips'] as const,
  lists: () => [...tripKeys.all, 'list'] as const,
  list: (filters: SearchTripsQuery) => [...tripKeys.lists(), filters] as const,
  myTrips: () => [...tripKeys.all, 'my-trips'] as const,
  myBookings: () => [...tripKeys.all, 'my-bookings'] as const,
  details: () => [...tripKeys.all, 'detail'] as const,
  detail: (id: string) => [...tripKeys.details(), id] as const,
};

/**
 * Hook to search trips
 */
export function useSearchTrips(query: SearchTripsQuery = {}, enabled = true) {
  return useQuery({
    queryKey: tripKeys.list(query),
    queryFn: () => searchTrips(query),
    enabled,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

/**
 * Hook to search trips with public access (no auth required)
 */
export function usePublicSearchTrips(query: SearchTripsQuery = {}, enabled = true) {
  return useQuery({
    queryKey: ['public-trips', query],
    queryFn: () => searchTrips(query, true),
    enabled,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

/**
 * Hook to get trips created by current user (driver)
 */
export function useMyTrips() {
  return useQuery({
    queryKey: tripKeys.myTrips(),
    queryFn: getMyTrips,
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * Hook to get trips where current user is a passenger
 */
export function useMyBookings() {
  return useQuery({
    queryKey: tripKeys.myBookings(),
    queryFn: getMyBookings,
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * Hook to get trip by ID
 */
export function useTripById(tripId: string, enabled = true) {
  return useQuery({
    queryKey: tripKeys.detail(tripId),
    queryFn: () => getTripById(tripId),
    enabled: enabled && !!tripId,
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * Hook to create a new trip
 */
export function useCreateTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (tripData: CreateTripDTO) => createTrip(tripData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tripKeys.all });
      toaster.create({
        description: 'Trip created successfully!',
        type: 'success',
      });
    },
    onError: (error: any) => {
      toaster.create({
        description: error?.message || 'Failed to create trip',
        type: 'error',
      });
    },
  });
}

/**
 * Hook to update a trip
 */
export function useUpdateTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ tripId, updateData }: { tripId: string; updateData: UpdateTripDTO }) =>
      updateTrip(tripId, updateData),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: tripKeys.all });
      if (data.id) {
        queryClient.setQueryData(tripKeys.detail(data.id), data);
      }
      toaster.create({
        description: 'Trip updated successfully!',
        type: 'success',
      });
    },
    onError: (error: any) => {
      toaster.create({
        description: error?.message || 'Failed to update trip',
        type: 'error',
      });
    },
  });
}

/**
 * Hook to delete/cancel a trip
 */
export function useDeleteTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (tripId: string) => deleteTrip(tripId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tripKeys.all });
      toaster.create({
        description: 'Trip cancelled successfully',
        type: 'success',
      });
    },
    onError: (error: any) => {
      toaster.create({
        description: error?.message || 'Failed to cancel trip',
        type: 'error',
      });
    },
  });
}

/**
 * Hook to book a trip
 */
export function useBookTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ tripId, bookingData }: { tripId: string; bookingData: BookTripDTO }) =>
      bookTrip(tripId, bookingData),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: tripKeys.all });
      if (data.id) {
        queryClient.setQueryData(tripKeys.detail(data.id), data);
      }
      toaster.create({
        description: 'Trip booked successfully!',
        type: 'success',
      });
    },
    onError: (error: any) => {
      toaster.create({
        description: error?.message || 'Failed to book trip',
        type: 'error',
      });
    },
  });
}

/**
 * Hook to cancel a booking
 */
export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ tripId, reason }: { tripId: string; reason?: string }) =>
      cancelBooking(tripId, reason),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: tripKeys.all });
      if (data.id) {
        queryClient.setQueryData(tripKeys.detail(data.id), data);
      }
      toaster.create({
        description: 'Booking cancelled successfully',
        type: 'success',
      });
    },
    onError: (error: any) => {
      toaster.create({
        description: error?.message || 'Failed to cancel booking',
        type: 'error',
      });
    },
  });
}

/**
 * Hook to accept a booking request
 */
export function useAcceptBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ tripId, passengerId }: { tripId: string; passengerId: string }) =>
      acceptBooking(tripId, passengerId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: tripKeys.all });
      if (data.id) {
        queryClient.setQueryData(tripKeys.detail(data.id), data);
      }
      toaster.create({
        description: 'Booking request accepted!',
        type: 'success',
      });
    },
    onError: (error: any) => {
      toaster.create({
        description: error?.message || 'Failed to accept booking',
        type: 'error',
      });
    },
  });
}

/**
 * Hook to reject a booking request
 */
export function useRejectBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ tripId, passengerId, reason }: { tripId: string; passengerId: string; reason?: string }) =>
      rejectBooking(tripId, passengerId, reason),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: tripKeys.all });
      if (data.id) {
        queryClient.setQueryData(tripKeys.detail(data.id), data);
      }
      toaster.create({
        description: 'Booking request rejected',
        type: 'info',
      });
    },
    onError: (error: any) => {
      toaster.create({
        description: error?.message || 'Failed to reject booking',
        type: 'error',
      });
    },
  });
}

/**
 * Hook to complete a trip
 */
export function useCompleteTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (tripId: string) => completeTrip(tripId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: tripKeys.all });
      if (data.id) {
        queryClient.setQueryData(tripKeys.detail(data.id), data);
      }
      toaster.create({
        description: 'Trip completed successfully!',
        type: 'success',
      });
    },
    onError: (error: any) => {
      toaster.create({
        description: error?.message || 'Failed to complete trip',
        type: 'error',
      });
    },
  });
}

