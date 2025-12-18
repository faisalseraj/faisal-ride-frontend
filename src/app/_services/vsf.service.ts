/**
 * VSF (Vehicle Storage Facility) Service - Placeholder
 * This was part of the original towing application
 * Can be repurposed for ride-sharing locations if needed
 */

export interface VSF {
  _id: string;
  name: string;
  companyName?: string;
  address?: string;
  physicalAddress?: string;
  mcrNumber?: string;
  dailyRate?: number;
  city?: string;
  state?: string;
  zipcode?: string;
  lat?: number;
  lng?: number;
  latitude?: number;
  longitude?: number;
  isActive?: boolean;
}

export const getVSFs = async (): Promise<VSF[]> => {
  // Placeholder implementation
  return [];
};

export const getVSFById = async (id: string): Promise<VSF | null> => {
  // Placeholder implementation
  return null;
};

export default {
  getVSFs,
  getVSFById,
};

