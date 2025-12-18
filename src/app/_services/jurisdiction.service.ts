/**
 * Jurisdiction Service - Placeholder
 * This was part of the original towing/parking application
 * Can be repurposed for ride-sharing regions if needed
 */

export interface IJurisdiction {
  _id: string;
  name: string;
  code?: string;
  state?: string;
  city?: string;
  county?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export const getJurisdictions = async (): Promise<IJurisdiction[]> => {
  // Placeholder implementation
  return [];
};

export const getJurisdictionById = async (id: string): Promise<IJurisdiction | null> => {
  // Placeholder implementation
  return null;
};

export default {
  getJurisdictions,
  getJurisdictionById,
};

