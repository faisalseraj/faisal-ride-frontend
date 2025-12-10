import { forgotPassword, resetPassword, verifyEmail } from '../_services/users.service';

import { redirect } from 'next/navigation';
import { toaster } from '@/components/ui/toaster';
import { useMutation } from '@tanstack/react-query';
import { useSelf } from './useSelf';

export const useForgotPassword = () => {
  const { self } = useSelf();
  const { mutate, isPending, data, error } = useMutation({
    mutationFn: forgotPassword,
    onSuccess: (data) => {
      if (data?.code) {
        toaster.create({
          title: data?.multiLangMessage ?? data.message,
          type: data?.code === 200 ? 'success' : 'error',
          duration: 4000,
        });
      } else {
        toaster.create({
          title: data?.multiLangMessage ?? data?.message,
          type: 'error',
          duration: 4000,
        });
      }
      return null;
    },
    onError: () => {
      toaster.create({
        title: 'Oops! Something went wrong while requesting forgot password',
        type: 'error',
        duration: 4000,
      });
    },
  });

  return {
    isLoading: isPending,
    forgotPassword: mutate,
    data,
    error,
  };
};

export const useSetPassword = () => {
  const {
    mutateAsync,
    isPending: isLoading,
    data,
    error,
  } = useMutation({
    mutationFn: async (data) => resetPassword(data as any),
    onSuccess: (data) => {
      console.log(data, 'password reset data ');
      if (data?.code === 200) {
        toaster.create({
          title: data?.multiLangMessage ?? data.message,
          type: 'success',
          duration: 4000,
        });
        window.location.href = '/auth/signin';
      } else {
        toaster.create({
          title: data?.multiLangMessage ?? data?.message,
          type: 'error',
          duration: 5000,
        });
      }
      return null;
    },
    onError: () => {
      toaster.create({
        title: 'Oops! Something went wrong while requesting forgot password',
        type: 'error',
        duration: 4000,
      });
    },
  });

  return {
    isLoading,
    setPassword: mutateAsync,
    data,
    error,
  };
};

export const useVerifyEmail = () => {
  const {
    mutate,
    isPending: isLoading,
    data,
    error,
  } = useMutation({
    mutationFn: verifyEmail,
    onSuccess: (data) => {
      toaster.create({
        title: 'Email verified successfully',
        type: 'success',
        duration: 4000,
      });
      return null;
    },
    onError: () => {
      toaster.create({
        title: 'Oops! Something went wrong while requesting forgot password',
        type: 'error',
        duration: 4000,
      });
    },
  });

  return {
    isLoading,
    verifyEmail: mutate,
    data,
    error,
  };
};
