import { queryUsersByType } from '../_services/users.service';
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';

export const useGetRenters = (excludeIds: string[]) => {
  const { data, isLoading, refetch, error } = useQuery({
    queryKey: ['all renters', 'users'],
    queryFn: async () => {
      const data = await queryUsersByType('renter');
      return data;
    },
  });
  const renters = useMemo(() => {
    const idsToString = excludeIds?.filter((id) => id)?.map((id: any) => id.toString());
    const filteredUsers = data?.results?.filter((user) => {
      return !idsToString?.includes(user?._id?.toString()) || user?.apartment?.length === 0;
    });
    return filteredUsers; // Simulating API response
  }, [data, excludeIds]);
  return {
    renters,
    isLoading,
    refetch,
    error,
  };
};
