import {
  ITowRequest,
  assignToTowOperator,
  createTowRequest,
  discardInviteToken,
  followUpTowRequest,
  getNextInvoiceNumber,
  getTowRequestById,
  getTowRequestStatusCounts,
  getTowRequestsIDs,
  oneTimeLink,
  queryTowRequests,
  reassignTowRequest,
  updateLiveLocation,
  updateTowRequest,
  updateTowRequestStatus,
  validateInviteToken,
} from '../_services/tow-requests.service';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { IUserWithTokens } from '../_services';

// Query Keys
export const towRequestKeys = {
  all: ['towRequests'] as const,
  lists: () => [...towRequestKeys.all, 'list'] as const,
  list: (filters: Record<string, any>) => [...towRequestKeys.lists(), filters] as const,
  details: () => [...towRequestKeys.all, 'detail'] as const,
  detail: (id: string) => [...towRequestKeys.details(), id] as const,
  statusCounts: () => [...towRequestKeys.all, 'statusCounts'] as const,
  invoiceNumber: () => [...towRequestKeys.all, 'invoiceNumber'] as const,
  inviteTokens: () => [...towRequestKeys.all, 'inviteTokens'] as const,
  inviteToken: (token: string) => [...towRequestKeys.inviteTokens(), token] as const,
};

// ---------- Query Hooks (GET operations) ----------

// Query tow requests with filters
export const useTowRequests = (query: any, enabled = true) => {
  return useQuery({
    queryKey: towRequestKeys.list(query),
    queryFn: () => queryTowRequests(query),
    enabled,
    staleTime: 1 * 60 * 1000, // 1 minute
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Get tow request by ID
export const useTowRequest = (id: string, enabled = true) => {
  return useQuery({
    queryKey: towRequestKeys.detail(id),
    queryFn: () => getTowRequestById(id),
    enabled: enabled && !!id,
    staleTime: 30 * 1000, // 30 seconds
    gcTime: 2 * 60 * 1000, // 2 minutes
  });
};

// Get tow request IDs
export const useTowRequestIDs = (enabled = true) => {
  return useQuery({
    queryKey: towRequestKeys.lists(),
    queryFn: getTowRequestsIDs,
    enabled,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Get tow request status counts
export const useTowRequestStatusCounts = (enabled = true) => {
  return useQuery({
    queryKey: towRequestKeys.statusCounts(),
    queryFn: getTowRequestStatusCounts,
    enabled,
    staleTime: 30 * 1000, // 30 seconds
    gcTime: 2 * 60 * 1000, // 2 minutes
    refetchInterval: 30 * 1000, // Refetch every 30 seconds
  });
};

// Get next invoice number
export const useNextInvoiceNumber = (enabled = true) => {
  return useQuery({
    queryKey: towRequestKeys.invoiceNumber(),
    queryFn: getNextInvoiceNumber,
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

// Validate invite token
export const useValidateInviteToken = (token: string, enabled = true) => {
  return useQuery({
    queryKey: towRequestKeys.inviteToken(token),
    queryFn: () => validateInviteToken(token),
    enabled: enabled && !!token,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

// Check grace time
// export const useCheckGraceTime = (token: string, enabled = true) => {
//   return useQuery({
//     queryKey: [...towRequestKeys.inviteToken(token), 'graceTime'],
//     queryFn: () => checkGraceTime(token),
//     enabled: enabled && !!token,
//     staleTime: 10 * 1000, // 10 seconds
//     gcTime: 30 * 1000, // 30 seconds
//     refetchInterval: 10 * 1000, // Refetch every 10 seconds
//   });
// };

// ---------- Mutation Hooks (POST/PUT/DELETE operations) ----------

// Create tow request
export const useCreateTowRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: any) => createTowRequest(data),
    onSuccess: () => {
      // Invalidate tow requests list
      queryClient.invalidateQueries({ queryKey: towRequestKeys.lists() });
      // Invalidate status counts
      queryClient.invalidateQueries({ queryKey: towRequestKeys.statusCounts() });
    },
  });
};

// Update tow request
export const useUpdateTowRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateTowRequest(id, data),
    onSuccess: (_, { id }) => {
      // Invalidate specific tow request and lists
      queryClient.invalidateQueries({ queryKey: towRequestKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: towRequestKeys.lists() });
      queryClient.invalidateQueries({ queryKey: towRequestKeys.statusCounts() });
    },
  });
};

// Assign to tow operator
export const useAssignToTowOperator = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: any) => assignToTowOperator(data),
    onSuccess: () => {
      // Invalidate tow requests list and status counts
      queryClient.invalidateQueries({ queryKey: towRequestKeys.lists() });
      queryClient.invalidateQueries({ queryKey: towRequestKeys.statusCounts() });
    },
  });
};

// Update tow request status
export const useUpdateTowRequestStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: any) => updateTowRequestStatus(data),
    onSuccess: () => {
      // Invalidate tow requests list and status counts
      queryClient.invalidateQueries({ queryKey: towRequestKeys.lists() });
      queryClient.invalidateQueries({ queryKey: towRequestKeys.statusCounts() });
    },
  });
};

// Follow up tow request
export const useFollowUpTowRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: any) => followUpTowRequest(data),
    onSuccess: () => {
      // Invalidate tow requests list
      queryClient.invalidateQueries({ queryKey: towRequestKeys.lists() });
    },
  });
};


// Discard invite token
export const useDiscardInviteToken = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (token: string) => discardInviteToken(token),
    onSuccess: (_, token) => {
      // Invalidate invite token queries
      queryClient.invalidateQueries({ queryKey: towRequestKeys.inviteToken(token) });
    },
  });
};

// Reassign tow request
export const useReassignTowRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ towRequestId, newOperatorId }: { towRequestId: string; newOperatorId: string }) =>
      reassignTowRequest(towRequestId, newOperatorId),
    onSuccess: (_, { towRequestId }) => {
      // Invalidate specific tow request and lists
      queryClient.invalidateQueries({ queryKey: towRequestKeys.detail(towRequestId) });
      queryClient.invalidateQueries({ queryKey: towRequestKeys.lists() });
      queryClient.invalidateQueries({ queryKey: towRequestKeys.statusCounts() });
    },
  });
};

// Update live location
export const useUpdateLiveLocation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ towRequestId, liveLocation }: { towRequestId: string; liveLocation: any }) =>
      updateLiveLocation(towRequestId, liveLocation),
    onSuccess: (_, { towRequestId }) => {
      // Invalidate specific tow request
      queryClient.invalidateQueries({ queryKey: towRequestKeys.detail(towRequestId) });
    },
  });
};
