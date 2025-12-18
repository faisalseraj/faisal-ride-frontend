/**
 * Apartment Complex Service - Placeholder
 * This was part of the original towing/parking application
 */

export interface IApartmentComplex {
  _id: string;
  id?: string;
  name: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export const getApartmentComplexes = async (): Promise<IApartmentComplex[]> => {
  // Placeholder implementation
  return [];
};

export const getApartmentComplexById = async (id: string): Promise<IApartmentComplex | null> => {
  // Placeholder implementation
  return null;
};

export default {
  getApartmentComplexes,
  getApartmentComplexById,
};

