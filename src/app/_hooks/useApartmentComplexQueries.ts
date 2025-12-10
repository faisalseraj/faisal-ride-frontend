import {
  IApartment,
  IApartmentComplex,
  addLicensesToApartmentComplex,
  attachRenterToApartment,
  createApartmentComplex,
  createNewApartment,
  deleteLicenseFromApartmentComplex,
  getRentersByApartmentId,
  listApartment,
  listApartmentComplexes,
  listTowCompanies,
  queryApartmentComplexes,
  queryCompanies,
  removeRenterFromApartment,
  updateAnApartment,
  updateApartmentComplex,
} from '../_services/apartmentComplex.service';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { User } from '../_services';

// Query Keys
export const apartmentComplexKeys = {
  all: ['apartmentComplexes'] as const,
  lists: () => [...apartmentComplexKeys.all, 'list'] as const,
  list: (filters: Record<string, any>) => [...apartmentComplexKeys.lists(), filters] as const,
  details: () => [...apartmentComplexKeys.all, 'detail'] as const,
  detail: (id: string) => [...apartmentComplexKeys.details(), id] as const,
  apartments: (id: string) => [...apartmentComplexKeys.detail(id), 'apartments'] as const,
  renters: (apartmentId: string) => [...apartmentComplexKeys.all, 'renters', apartmentId] as const,
  towCompanies: () => [...apartmentComplexKeys.all, 'towCompanies'] as const,
};

// ---------- Query Hooks (GET operations) ----------

// Query apartment complexes with filters
export const useApartmentComplexes = (query: any, enabled = true) => {
  return useQuery({
    queryKey: apartmentComplexKeys.list(query),
    queryFn: () => queryCompanies(query),
    enabled,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};

// List all apartment complexes
export const useListApartmentComplexes = (enabled = true) => {
  return useQuery({
    queryKey: apartmentComplexKeys.lists(),
    queryFn: listApartmentComplexes,
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

// List tow companies
export const useListTowCompanies = (enabled = true) => {
  return useQuery({
    queryKey: apartmentComplexKeys.towCompanies(),
    queryFn: listTowCompanies,
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

// Get apartment complex by ID
export const useApartmentComplex = (id: string, enabled = true) => {
  return useQuery({
    queryKey: apartmentComplexKeys.detail(id),
    queryFn: () => listApartment(id),
    enabled: enabled && !!id,
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });
};

// Query apartment complexes with pagination and search
export const useQueryApartmentComplexes = (
  page: number,
  limit: number,
  search?: string,
  filters: any = {},
  enabled = true
) => {
  return useQuery({
    queryKey: apartmentComplexKeys.list({ page, limit, search, ...filters }),
    queryFn: () => queryApartmentComplexes(page, limit, search, filters),
    enabled,
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });
};

// Get renters by apartment ID
export const useRentersByApartmentId = (apartmentId: string, enabled = true) => {
  return useQuery({
    queryKey: apartmentComplexKeys.renters(apartmentId),
    queryFn: () => getRentersByApartmentId(apartmentId),
    enabled: enabled && !!apartmentId,
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });
};

// ---------- Mutation Hooks (POST/PUT/DELETE operations) ----------

// Create apartment complex
export const useCreateApartmentComplex = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: any) => createApartmentComplex(data),
    onSuccess: () => {
      // Invalidate apartment complexes list
      queryClient.invalidateQueries({ queryKey: apartmentComplexKeys.lists() });
    },
  });
};

// Update apartment complex
export const useUpdateApartmentComplex = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateApartmentComplex(id, data),
    onSuccess: (_, { id }) => {
      // Invalidate specific apartment complex and lists
      queryClient.invalidateQueries({ queryKey: apartmentComplexKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: apartmentComplexKeys.lists() });
    },
  });
};

// Create new apartment
export const useCreateNewApartment = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => createNewApartment(id, data),
    onSuccess: (_, { id }) => {
      // Invalidate apartment complex details and apartments list
      queryClient.invalidateQueries({ queryKey: apartmentComplexKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: apartmentComplexKeys.apartments(id) });
    },
  });
};

// Update apartment
export const useUpdateApartment = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateAnApartment(id, data),
    onSuccess: () => {
      // Invalidate apartment complexes list
      queryClient.invalidateQueries({ queryKey: apartmentComplexKeys.lists() });
    },
  });
};

// Add licenses to apartment complex
export const useAddLicensesToApartmentComplex = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: any) => addLicensesToApartmentComplex(data),
    onSuccess: () => {
      // Invalidate apartment complexes list
      queryClient.invalidateQueries({ queryKey: apartmentComplexKeys.lists() });
    },
  });
};

// Delete license from apartment complex
export const useDeleteLicenseFromApartmentComplex = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: any) => deleteLicenseFromApartmentComplex(data),
    onSuccess: () => {
      // Invalidate apartment complexes list
      queryClient.invalidateQueries({ queryKey: apartmentComplexKeys.lists() });
    },
  });
};

// Remove renter from apartment
export const useRemoveRenterFromApartment = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ apartmentId, renterId }: { apartmentId: string; renterId: string }) =>
      removeRenterFromApartment(apartmentId, renterId),
    onSuccess: (_, { apartmentId }) => {
      // Invalidate renters list for this apartment
      queryClient.invalidateQueries({ queryKey: apartmentComplexKeys.renters(apartmentId) });
      // Invalidate apartment complexes list
      queryClient.invalidateQueries({ queryKey: apartmentComplexKeys.lists() });
    },
  });
};

// Attach renter to apartment
export const useAttachRenterToApartment = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: {
      apartmentId: string;
      renterId: string;
      apartmentComplexId: string;
    }) => attachRenterToApartment(data),
    onSuccess: (_, { apartmentId }) => {
      // Invalidate renters list for this apartment
      queryClient.invalidateQueries({ queryKey: apartmentComplexKeys.renters(apartmentId) });
      // Invalidate apartment complexes list
      queryClient.invalidateQueries({ queryKey: apartmentComplexKeys.lists() });
    },
  });
};
