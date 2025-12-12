import {
  ICompany,
  addUpdateDeleteLicenseRenter,
  attachLicense,
  attachOccupantToApartment,
  createOccupant,
  createUser,
  deleteOccupant,
  queryCompanies,
  resendverificationLink,
  updateOccupant,
  updateUserStatus,
} from '../_services/company.service';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { PaginatedResponse } from '../_services';

// Query Keys
export const companyKeys = {
  all: ['companies'] as const,
  lists: () => [...companyKeys.all, 'list'] as const,
  list: (filters: Record<string, any>) => [...companyKeys.lists(), filters] as const,
  details: () => [...companyKeys.all, 'detail'] as const,
  detail: (id: string) => [...companyKeys.details(), id] as const,
};

// ---------- Query Hooks (GET operations) ----------

// Query companies with filters
export const useCompanies = (query: any, userType: string, enabled = true) => {
  return useQuery({
    queryKey: companyKeys.list({ ...query, userType }),
    queryFn: () => queryCompanies(query, userType),
    enabled,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};

// ---------- Mutation Hooks (POST/PUT/DELETE operations) ----------

// Create user
export const useCreateUser = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: any) => createUser(data),
    onSuccess: () => {
      // Invalidate companies list to refetch updated data
      queryClient.invalidateQueries({ queryKey: companyKeys.lists() });
    },
  });
};

// Create occupant
export const useCreateOccupant = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: any) => createOccupant(data),
    onSuccess: () => {
      // Invalidate companies list to refetch updated data
      queryClient.invalidateQueries({ queryKey: companyKeys.lists() });
    },
  });
};

// Update occupant
export const useUpdateOccupant = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: any) => updateOccupant(data),
    onSuccess: () => {
      // Invalidate companies list to refetch updated data
      queryClient.invalidateQueries({ queryKey: companyKeys.lists() });
    },
  });
};

// Delete occupant
export const useDeleteOccupant = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: any) => deleteOccupant(data),
    onSuccess: () => {
      // Invalidate companies list to refetch updated data
      queryClient.invalidateQueries({ queryKey: companyKeys.lists() });
    },
  });
};

// Attach occupant to apartment
export const useAttachOccupantToApartment = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: any) => attachOccupantToApartment(data),
    onSuccess: () => {
      // Invalidate companies list to refetch updated data
      queryClient.invalidateQueries({ queryKey: companyKeys.lists() });
    },
  });
};

// Add/Update/Delete license renter
export const useAddUpdateDeleteLicenseRenter = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ apartmentComplex, apartmentId, data }: { apartmentComplex: string; apartmentId: string; data: any }) =>
      addUpdateDeleteLicenseRenter(apartmentComplex, apartmentId, data),
    onSuccess: () => {
      // Invalidate companies list to refetch updated data
      queryClient.invalidateQueries({ queryKey: companyKeys.lists() });
    },
  });
};

// Attach license
export const useAttachLicense = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: {
      apartmentComplexId: string;
      apartmentId: string;
      licenseId: string;
      renterId: string;
    }) => attachLicense(data),
    onSuccess: () => {
      // Invalidate companies list to refetch updated data
      queryClient.invalidateQueries({ queryKey: companyKeys.lists() });
    },
  });
};

// Resend verification link
export const useResendVerificationLink = () => {
  return useMutation({
    mutationFn: (data: any) => resendverificationLink(data),
  });
};

// Update user status
export const useUpdateUserStatus = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateUserStatus(id, data),
    onSuccess: (_, { id }) => {
      // Invalidate specific user and companies list
      queryClient.invalidateQueries({ queryKey: companyKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: companyKeys.lists() });
    },
  });
};
