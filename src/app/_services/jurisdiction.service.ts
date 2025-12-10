// src/app/_services/jurisdiction.service.ts
import { PaginatedResponse, call } from '.';

export interface JurisdictionCharges {
  unloadedEnrouteMileage: number;
  loadedHookedMileage: number;
  impoundFee: number;
  privatePropertyTowFee: number;
  notificationFee: number;
  dailyImpoundRate: number;
}

export interface IJurisdiction {
  id?: string;
  _id?: string;
  name: string;
  description?: string;
  lat: number;
  lng: number;
  city: string;
  state:string;
  zip: string;
  county: string;
  charges: JurisdictionCharges;
  chargesUpdatedAt?: string;
  isVerified?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type CreateJurisdictionDTO = Omit<IJurisdiction, 'id' | '_id' | 'createdAt' | 'updatedAt'>;
export type UpdateJurisdictionDTO = Partial<CreateJurisdictionDTO>;

export const queryJurisdictions = async (query: any) => {
  return await call<PaginatedResponse<IJurisdiction>>({
    method: 'GET',
    path: `v1/jurisdictions`,
    query: { ...query },
  });
};

export const getJurisdictionById = async (id: string) => {
  return await call<IJurisdiction>({
    method: 'GET',
    path: `v1/jurisdictions/${id}`,
  });
};

export const createJurisdiction = async (data: CreateJurisdictionDTO) => {
  return await call<IJurisdiction>({
    method: 'POST',
    path: `v1/jurisdictions`,
    data,
  });
};

export const updateJurisdiction = async (id: string, data: UpdateJurisdictionDTO) => {
  return await call<IJurisdiction>({
    method: 'PATCH',
    path: `v1/jurisdictions/${id}`,
    data,
  });
};

export const deleteJurisdiction = async (id: string) => {
  return await call<{ success: boolean }>({
    method: 'DELETE',
    path: `v1/jurisdictions/${id}`,
  });
};

export const bulkUpdateJurisdictions = async (data: { jurisdictionIds: string[]; updates: Partial<IJurisdiction> }) => {
  return await call<{ modifiedCount: number; matchedCount: number }>({
    method: 'PATCH',
    path: `v1/jurisdictions/bulk-update`,
    data,
  });
};
