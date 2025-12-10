import { getTowRequestById } from '../_services/tow-requests.service';
import { useQuery } from '@tanstack/react-query';

export const useGetTowRequestById = (id?: string) => {
  const { isLoading, isFetching, data, error, refetch, isRefetching } = useQuery({
    queryKey: ['tow-request', id],
    queryFn: async () => await getTowRequestById(id!),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
    refetchIntervalInBackground: true, // Continue refetching when tab is not active
    enabled: !!id,
    retry: (failureCount, error: any) => {
      // Don't retry on access control or not found errors
      const errorMessage = error?.message || '';
      if (errorMessage.includes('permission') || errorMessage.includes('access') || 
          errorMessage.includes('not found') || errorMessage.includes('403') || 
          errorMessage.includes('404') || errorMessage.includes('204')) {
        return false;
      }
      return failureCount < 3;
    },
  });

  // Check if error is access control related
  // Since the call function throws generic errors, we need to check the error message
  const errorMessage = error?.message || '';
  const isAccessDenied = errorMessage.includes('permission') || errorMessage.includes('access') || errorMessage.includes('403');
  // Check for not found: either error message contains not found/404/204 OR data is null (204 No Content response)
  const isNotFound = errorMessage.includes('not found') || errorMessage.includes('404') || errorMessage.includes('204') || (data === null && !isLoading);
  return {
    towRequestLoading: isLoading || isRefetching,
    towRequestFetching: isFetching,
    towRequestOnlyLoading: isLoading,
    towRequest: data,
    refetch: refetch,
    towRequestError: error,
    isAccessDenied,
    isNotFound,
  };
};
