import {
  ILog,
  LogCounts,
  queryEmailLogs,
  queryLogs,
} from '../_services/logs.service';

import { PaginatedResponse } from '../_services';
import { useQuery } from '@tanstack/react-query';

// Query Keys
export const logsKeys = {
  all: ['logs'] as const,
  lists: () => [...logsKeys.all, 'list'] as const,
  list: (filters: Record<string, any>) => [...logsKeys.lists(), filters] as const,
  emailLogs: () => [...logsKeys.all, 'emailLogs'] as const,
  emailLogsList: (filters: Record<string, any>) => [...logsKeys.emailLogs(), filters] as const,
};

// ---------- Query Hooks (GET operations) ----------

// Query logs with filters
export const useLogs = (query: any, enabled = true) => {
  return useQuery({
    queryKey: logsKeys.list(query),
    queryFn: () => queryLogs(query),
    enabled,
    staleTime: 1 * 60 * 1000, // 1 minute
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Query email logs with filters
export const useEmailLogs = (query: any, enabled = true) => {
  return useQuery({
    queryKey: logsKeys.emailLogsList(query),
    queryFn: () => queryEmailLogs(query),
    enabled,
    staleTime: 1 * 60 * 1000, // 1 minute
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};
