import {
  createSystemSettings,
  getSystemSettings,
  updateSystemSettings,
} from '../_services/systemSettings.service';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

// Query Keys
export const systemSettingsKeys = {
  all: ['systemSettings'] as const,
  current: () => [...systemSettingsKeys.all, 'current'] as const,
};

// ---------- Query Hooks (GET operations) ----------

// Get system settings
export const useSystemSettings = (enabled = true) => {
  return useQuery({
    queryKey: systemSettingsKeys.current(),
    queryFn: getSystemSettings,
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

// ---------- Mutation Hooks (POST/PUT/DELETE operations) ----------

// Create system settings
export const useCreateSystemSettings = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: any) => createSystemSettings(data),
    onSuccess: () => {
      // Invalidate system settings to refetch updated data
      queryClient.invalidateQueries({ queryKey: systemSettingsKeys.current() });
    },
  });
};

// Update system settings
export const useUpdateSystemSettings = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: any) => updateSystemSettings(data),
    onSuccess: () => {
      // Invalidate system settings to refetch updated data
      queryClient.invalidateQueries({ queryKey: systemSettingsKeys.current() });
    },
  });
};
