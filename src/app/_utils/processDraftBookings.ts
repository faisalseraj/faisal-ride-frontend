/**
 * Utility functions for managing and processing draft bookings stored in local storage
 */

import { BookTripDTO } from '@/app/_services/trips.service';
import { bookTrip } from '@/app/_services/trips.service';
import { toaster } from '@/components/ui/toaster';

export interface BookingDraft {
  tripId: string;
  bookingData: BookTripDTO;
  createdAt: string;
}

const BOOKING_DRAFT_STORAGE_KEY = 'faisal_ride_booking_draft';

/**
 * Get booking draft from local storage
 */
export const getBookingDraft = (): BookingDraft | null => {
  if (typeof window === 'undefined') return null;
  try {
    const stored = localStorage.getItem(BOOKING_DRAFT_STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

/**
 * Clear booking draft from local storage
 */
export const clearBookingDraft = () => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(BOOKING_DRAFT_STORAGE_KEY);
  } catch (e) {
    console.error('Failed to clear booking draft:', e);
  }
};

/**
 * Save booking draft to local storage
 */
export const saveBookingDraft = (draft: BookingDraft) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(BOOKING_DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch (e) {
    console.error('Failed to save booking draft:', e);
  }
};

/**
 * Process booking draft after authentication
 * Redirects to trip page for user confirmation instead of auto-booking
 */
export const processDraftBooking = async (userId: string): Promise<boolean> => {
  const draft = getBookingDraft();
  
  if (!draft) {
    return false;
  }

  try {
    // Check if trip still exists
    const { getTripById } = await import('@/app/_services/trips.service');
    const trip = await getTripById(draft.tripId);

    if (!trip) {
      toaster.create({
        title: 'Trip Not Found',
        description: 'This trip no longer exists. Please look for another trip.',
        type: 'error',
        duration: 8000,
      });
      clearBookingDraft();
      return false;
    }

    // Check if trip is still scheduled/active
    if (trip.status !== 'scheduled' && trip.status !== 'active') {
      toaster.create({
        title: 'Trip Not Available',
        description: `This trip is ${trip.status}. Please look for another trip.`,
        type: 'error',
        duration: 8000,
      });
      clearBookingDraft();
      return false;
    }

    // Instead of auto-booking, redirect to trip page with draft booking info
    // The trip page will show a confirmation dialog
    if (typeof window !== 'undefined') {
      // Store draft booking info in sessionStorage for the trip page to pick up
      sessionStorage.setItem('pending_booking_draft', JSON.stringify({
        tripId: draft.tripId,
        bookingData: draft.bookingData,
        createdAt: draft.createdAt,
      }));
      
      // Redirect to trip page - user will confirm booking there
      window.location.href = `/trips/${draft.tripId}?pendingBooking=true`;
    }

    return true;
  } catch (error: any) {
    console.error('Failed to process booking draft:', error);
    
    toaster.create({
      title: 'Booking Setup Failed',
      description: error?.message || 'Unable to set up your booking. Please try again.',
      type: 'error',
      duration: 5000,
    });
    
    clearBookingDraft();
    return false;
  }
};

