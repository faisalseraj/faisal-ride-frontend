import { getTowRequestsIDs } from '../_services/tow-requests.service';
import { useQuery } from '@tanstack/react-query';
import { useSelf } from './useSelf';

export const useGetTowRequestsIDs = () => {
  const { self } = useSelf();
  const { isLoading, data, isRefetching } = useQuery({
    queryKey: ['tow-request-ids', self?.id],
    queryFn: async () => await getTowRequestsIDs(),

    staleTime: Infinity,
    enabled: !!self?._id || !!self?.id,
  });
  return {
    loading: isLoading || isRefetching,
    ids: data?.filter((req) => req.status !== 'COMPLETED' && req.status !== 'CANCELLED')?.map((req) => req._id) ?? [],
  };
};
