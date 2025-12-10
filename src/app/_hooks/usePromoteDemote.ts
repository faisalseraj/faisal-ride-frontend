import { useMutation, useQuery } from '@tanstack/react-query';

import { approveRejectPromoteDemote } from '../_services/users.service';
import { toaster } from '@/components/ui/toaster';
import { useSearchParams } from 'next/navigation';

let isCalled = false;
export const useApproveRejectPromoteDemote = () => {
  const {
    mutateAsync,
    isPending: isLoading,
    data,
    error,
  } = useMutation({
    mutationFn: async (data) => {
      isCalled = true;
      return await approveRejectPromoteDemote(data as any);
    },
    onSuccess: (data) => {
      toaster.create({
        title: data?.message,
        type: 'success',
        duration: 4000,
      });

      return data;
    },
    onError: (error) => {
      toaster.create({
        title: 'Oops! Something went wrong ',
        type: 'error',
        duration: 4000,
      });
      return error;
    },
  });

  return {
    isLoading,
    approveRejectPromoteDemote: mutateAsync,
    data,
    error,
    isCalled,
  };
};

export const useApproveRejectPromoteDemoteQuery = () => {
  const [tokenObj, status] = useSearchParams();
  const token = tokenObj?.[1];
  const statusStr = status?.[1];
  const tokenStr = token as string;

  const { isLoading, data, refetch, error } = useQuery({
    queryKey: ['promote-demote', token, statusStr],
    queryFn: async () => {
      const data = await approveRejectPromoteDemote({ status: statusStr, token: tokenStr });
      toaster.create({
        title: data?.multiLangMessage || data?.message,
        type: data?.multiLangMessage ? 'error' : 'success',
        duration: 4000,
      });
      return data
    },
    enabled: !!token && !!statusStr,
  });

  return {
    isLoading,
    data: data as any,
    error,
    isCalled,
  };
};
