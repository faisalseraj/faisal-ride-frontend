import { approveRejectUser, getNewUserById } from '../_services/new-user.service';
import { useMutation, useQuery } from '@tanstack/react-query';

import { getCookie } from 'cookies-next/client';
import { toaster } from '@/components/ui/toaster';
import { useSearchParams } from 'next/navigation';

export const useGetNewUser = () => {
  const searchParams = useSearchParams();
  const userId = searchParams.get('uid');
  const { isLoading, isFetching, data, error, refetch, isRefetching } = useQuery({
    queryKey: ['new user'],
    queryFn: async () => await getNewUserById(userId!),

    staleTime: Infinity,
  });

  return {
    newUserLoading: isLoading || isRefetching,
    newUserFetching: isFetching,
    newUserOnlyLoading: isLoading,
    newUser: data,
    refetch: refetch,
    newUserError: error,
  };
};

export const useApproveRejectUser = (onSuccess?:any) => {
  const { isPending, isSuccess, isError, data, error, mutateAsync } = useMutation({
    mutationFn: approveRejectUser,
    onSuccess: (data) => {
      toaster.create({
        title: 'Request has been sent successfully fulfilled',
        type: 'success',
        duration: 4000,
      });
      onSuccess(10);
      // queryClient?.refetchQueries({ queryKey: [""] });
    },
    onError: (error) => {
      console.log(error, 'error is here');
      toaster.create({
        title: '' + error,
        type: 'error',
        duration: 4000,
      });
      // queryClient?.refetchQueries({ queryKey: [""] });
    },
  });
  return {
    isLoading: isPending,
    isSuccess,
    isError,
    approveRejectNewUser: mutateAsync,
    data,
    error,
  };
};
