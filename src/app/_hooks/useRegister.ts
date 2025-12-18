import { IRegisterUser, registerUser } from '@/app/_services/users.service';
import { toaster } from '@/components/ui/toaster';
import { useSignIn } from './useSignIn';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export const useRegister = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { setTokensInStorage } = useSignIn();

  const register = async (user: IRegisterUser) => {
    setIsLoading(true);
    
    try {
      const res = await registerUser(user);
      
      if (res?.tokens) {
        toaster.create({
          title: 'Account created successfully! You can now complete your profile.',
          type: 'success',
          duration: 5000,
        });

        // Process draft trips and bookings automatically after signup
        // Note: processDraftBooking is called inside setTokensInStorage, so we don't call it again here
        await setTokensInStorage(res as any, true);
      } else {
        toaster.create({
          title: res?.multiLangMessage ?? res?.message ?? 'Registration failed. Please try again.',
          type: 'error',
          duration: 5000,
        });
      }
      
      return res;
    } catch (error: any) {
      console.error('Registration error:', error);
      toaster.create({
        title: error?.message ?? 'Registration failed. Please try again.',
        type: 'error',
        duration: 5000,
      });
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    register,
    isLoading,
  };
};

