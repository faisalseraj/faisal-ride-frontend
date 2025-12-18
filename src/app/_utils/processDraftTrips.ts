import { CreateTripDTO, createTrip, ILocation } from '@/app/_services/trips.service';
import { toaster } from '@/components/ui/toaster';
import { format } from 'date-fns';
import { getCurrency } from '@/app/_utils/currency';

// Types
export interface TripDraft extends Partial<CreateTripDTO> {
  userType?: 'driver' | 'passenger';
  createdAt?: string;
  departureDate?: string; // Can be ISO datetime or date-only
  departureTime?: string; // HH:mm format (legacy)
}

// Constants
const DRAFT_STORAGE_KEY = 'faisal_ride_trip_draft';

/**
 * Get draft trip from localStorage
 */
export const getDraftTrip = (): TripDraft | null => {
  if (typeof window === 'undefined') return null;
  try {
    const stored = localStorage.getItem(DRAFT_STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

/**
 * Clear draft trip from localStorage
 */
export const clearDraftTrip = () => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch (e) {
    console.error('Failed to clear draft:', e);
  }
};

/**
 * Convert draft trip to CreateTripDTO format
 */
const convertDraftToTripDTO = (draft: TripDraft): CreateTripDTO | null => {
  if (!draft.origin || !draft.destination || !draft.departureDate) {
    return null;
  }

  // Handle date/time conversion
  let departureDate: string;
  let departureTime: string;

  if (draft.departureDate.includes('T')) {
    // New format: ISO datetime string (YYYY-MM-DDTHH:mm:ss)
    const dateObj = new Date(draft.departureDate);
    departureDate = dateObj.toISOString().split('T')[0]; // YYYY-MM-DD
    departureTime = format(dateObj, 'HH:mm'); // HH:mm
  } else {
    // Old format: date-only or separate date/time
    departureDate = draft.departureDate;
    departureTime = draft.departureTime || '12:00'; // Default to noon if no time
  }

  return {
    origin: draft.origin as ILocation,
    destination: draft.destination as ILocation,
    departureDate,
    departureTime,
    // totalSeats in draft represents available seats (passenger seats)
    // Backend expects total capacity including driver, so we add 1
    totalSeats: (draft.totalSeats || 3) + 1,
    pricePerSeat: draft.pricePerSeat || 0,
    currency: draft.currency || getCurrency(),
    smokingAllowed: draft.smokingAllowed || false,
    petsAllowed: draft.petsAllowed || false,
    musicAllowed: draft.musicAllowed !== false,
    luggageSpace: draft.luggageSpace !== false,
    description: draft.description,
  };
};

/**
 * Automatically process and create draft trips after user authentication
 * This is called after signup/login to automatically create trips from drafts
 */
export const processDraftTrips = async (userId: string): Promise<boolean> => {
  const draft = getDraftTrip();
  
  if (!draft) {
    return false; // No draft to process
  }

  // Only process driver trips (passenger trips not supported yet)
  if (draft.userType !== 'driver') {
    console.log('Skipping draft trip: passenger trips not yet supported');
    clearDraftTrip();
    return false;
  }

  // Validate required fields
  if (!draft.origin || !draft.destination || !draft.departureDate) {
    console.log('Skipping draft trip: missing required fields');
    clearDraftTrip();
    return false;
  }

  try {
    const tripData = convertDraftToTripDTO(draft);
    
    if (!tripData) {
      console.error('Failed to convert draft to trip DTO');
      clearDraftTrip();
      return false;
    }

    // Create the trip
    const newTrip = await createTrip(tripData);
    
    // Clear draft after successful creation
    clearDraftTrip();

    // Show success notification
    toaster.create({
      title: 'Trip Created Automatically!',
      description: `Your trip from ${draft.origin.address} to ${draft.destination.address} has been published.`,
      type: 'success',
      duration: 5000,
    });

    console.log('Draft trip created successfully:', newTrip);
    return true;
  } catch (error: any) {
    console.error('Failed to create draft trip:', error);
    
    // Don't clear draft on error - let user retry manually
    toaster.create({
      title: 'Could not auto-create trip',
      description: 'Your trip draft is saved. Please complete it manually.',
      type: 'info',
      duration: 5000,
    });
    
    return false;
  }
};

