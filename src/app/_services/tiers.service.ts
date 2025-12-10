import { PaginatedResponse, call } from ".";

export interface ITier {
  id: string;
  name: string;
  description?: string;
  price: number;
  billingInterval: 'day' | 'week' | 'month' | 'year';
  freeTowRequests: number;
  additionalTowCost: number;
  features?: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NewTier {
  name: string;
  description?: string;
  price: number;
  billingInterval: 'day' | 'week' | 'month' | 'year';
  freeTowRequests?: number;
  additionalTowCost: number;
  features?: string[];
  isActive?: boolean;
}

export const getAllTiers = async () => {
  return await call<PaginatedResponse<ITier>>({
    method: 'GET',
    path: 'v1/tiers',
  });
};

export const getActiveTiers = async () => {
  return await call<ITier[]>({
    method: 'GET',
    path: 'v1/tiers/active',
  });
};

export const getTierById = async (id: string) => {
  return await call<ITier>({
    method: 'GET',
    path: `v1/tiers/${id}`,
  });
};

export const createTier = async (data: any) => {
  return await call<ITier>({
    method: 'POST',
    path: 'v1/tiers',
    data,
  });
};

export const updateTier = async (id: string, data: Partial<NewTier>) => {
  return await call<ITier>({
    method: 'PATCH',
    path: `v1/tiers/${id}`,
    data,
  });
};

export const deleteTier = async (id: string) => {
  return await call<void>({
    method: 'DELETE',
    path: `v1/tiers/${id}`,
  });
};

export const hardDeleteTier = async (id: string) => {
  return await call<void>({
    method: 'DELETE',
    path: `v1/tiers/${id}/hard-delete`,
  });
};
