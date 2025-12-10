import { IRecentLicensePlate, getRecentLicensePlates } from '../_services/tow-requests.service';

import { useQuery } from '@tanstack/react-query';

export const useRecentLicensePlates = (enabled: boolean = true, limit: number = 10) => {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['recent-license-plates', limit],
    queryFn: () => getRecentLicensePlates(limit),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    enabled,
  });

  return {
    recentPlates: data || [],
    isLoading,
    error,
    refetch,
  };
};

export type { IRecentLicensePlate };

