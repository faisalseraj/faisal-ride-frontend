import { getTowRequestById } from '../_services/tow-requests.service';
import { getUser } from '../_services/users.service';
import { useQuery } from '@tanstack/react-query';

export const useGetUserById = (id?: string) => {
  const { isLoading, isFetching, data, error, refetch, isRefetching } = useQuery({
    queryKey: ['user-by-id', id],
    queryFn: async () => await getUser(id!),

    staleTime: Infinity,
    enabled: !!id,
  });

  return {
    userLoading: isLoading || isRefetching,
    userFetching: isFetching,
    userOnlyLoading: isLoading,
    user: data,
    refetch: refetch,
    userError: error,
  };
};
