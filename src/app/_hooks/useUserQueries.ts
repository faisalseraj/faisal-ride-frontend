import {
  User,
  UserListResponse,
  getAllUsers,
  getUserById,
  getUsersByType,
} from '../_services/user.service';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

// Query Keys
export const userKeys = {
  all: ['users'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  list: (filters: Record<string, any>) => [...userKeys.lists(), filters] as const,
  details: () => [...userKeys.all, 'detail'] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
  adminDirect: () => [...userKeys.all, 'adminDirect'] as const,
};

// ---------- Query Hooks (GET operations) ----------

// Get all users with pagination and search
export const useAllUsers = (page = 1, limit = 100, search?: string, enabled = true) => {
  return useQuery({
    queryKey: userKeys.list({ page, limit, search, userType: 'ALL' }),
    queryFn: () => getAllUsers(page, limit, search),
    enabled,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Get users by type
export const useUsersByType = (userType: string, page = 1, limit = 100, enabled = true) => {
  return useQuery({
    queryKey: userKeys.list({ page, limit, userType }),
    queryFn: () => getUsersByType(userType, page, limit),
    enabled: enabled && !!userType,
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });
};

// Get user by ID
export const useUser = (userId: string, enabled = true) => {
  return useQuery({
    queryKey: userKeys.detail(userId),
    queryFn: () => getUserById(userId),
    enabled: enabled && !!userId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

// ---------- Mutation Hooks (POST/PUT/DELETE operations) ----------
// Note: These would be implemented when user creation/update/delete endpoints are available

// Example mutation for updating user (when available)
export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ userId, userData }: { userId: string; userData: Partial<User> }) => {
      // This would call an update user API when available
      throw new Error('Update user API not implemented yet');
    },
    onSuccess: (updatedUser, { userId }) => {
      // Update user in cache
      queryClient.setQueryData(userKeys.detail(userId), updatedUser);
      
      // Invalidate user lists to refetch updated data
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
};

// Example mutation for deleting user (when available)
export const useDeleteUser = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (userId: string) => {
      // This would call a delete user API when available
      throw new Error('Delete user API not implemented yet');
    },
    onSuccess: (_, userId) => {
      // Remove user from cache
      queryClient.removeQueries({ queryKey: userKeys.detail(userId) });
      
      // Invalidate user lists to refetch updated data
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
};
