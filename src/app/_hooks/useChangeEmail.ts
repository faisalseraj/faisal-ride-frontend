import { changeEmail, requestOTPForEmailChange } from '../_services/emailChange.service';

import { toaster } from '@/components/ui/toaster';
import { useMutation } from '@tanstack/react-query';

export const useRequestOTP = (onSuccess: any) => {
  const { isPending, isSuccess, isError, data, error, mutateAsync } = useMutation({
    mutationFn: requestOTPForEmailChange,
    onSuccess: () => {
      toaster.create({
        title: 'An OTP has been sent to your email, please check and provide the OTP',
        type: 'success',
        duration: 4000,
      });
      onSuccess();
      // queryClient?.refetchQueries({ queryKey: [""] });
    },
    onError: (error) => {
      debugger
      console.log(error, 'error is here');
      toaster.create({
        title: '' + error?.message,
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
    requestOTPForEmailChange: mutateAsync,
    data,
    error,
  };
};

export const useChangeEmail = () => {
  const { isPending, isSuccess, isError, data, error, mutateAsync } = useMutation({
    mutationFn: changeEmail,
    onSuccess: () => {
      toaster.create({
        title: 'Your email has been changed successfully',
        type: 'success',
        duration: 4000,
      });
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
    changeEmail: mutateAsync,
    data,
    error,
  };
};
