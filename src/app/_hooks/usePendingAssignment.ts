import { getPendingAssignment } from '../_services/tow-requests.service';
import { useQuery } from '@tanstack/react-query';
import { useSelf } from './useSelf';

interface PendingAssignmentResponse {
  success: boolean;
  message: string;
  data: any | null;
}

export const usePendingAssignment = () => {
  const { self } = useSelf();
  
  const {
    data: pendingAssignment,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['pending-assignment', self?.id],
    queryFn: async (): Promise<PendingAssignmentResponse> => {
      const response = await getPendingAssignment();
      return response as any;
    },
    enabled: !!self?.id && self?.userType === 'tow-company-employee' && self?.isTowOperator,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    staleTime: 0, // Always fetch fresh data
    retry: 1,
  });


  return {
    pendingAssignment: pendingAssignment?.data || null,
    hasPendingAssignment: pendingAssignment?.data?._id ? true : false,
    isLoading,
    error,
    refetch,
  };
};
