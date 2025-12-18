import {
  IRegisterUser,
  loginWithEmailAndOtp,
  registerUser,
  resendEmailLoginOTP,
  verifyEmailLogin,
} from '@/app/_services/users.service';
// import { useCustomToast } from '@/components/CustomToast';
import { useRouter, useSearchParams } from 'next/navigation';

import JSEncrypt from 'jsencrypt';
import { routes } from '../_routes/routes';
import { toaster } from '@/components/ui/toaster';
import { useSignIn } from './useSignIn';
import { useState } from 'react';

// utils/encryption.ts
export async function encryptPassword(plainPassword: string, base64PublicKey: string): Promise<string> {
  // 1. Convert Base64 PEM key to SPKI format
  const pemHeader = '-----BEGIN PUBLIC KEY-----';
  const pemFooter = '-----END PUBLIC KEY-----';
  const pemContents = base64PublicKey.replace(pemHeader, '').replace(pemFooter, '').replace(/\s/g, '');
  const binaryDerString = atob(pemContents);
  const binaryDer = new Uint8Array(binaryDerString.length);
  for (let i = 0; i < binaryDerString.length; i++) {
    binaryDer[i] = binaryDerString.charCodeAt(i);
  }

  // 2. Import public key
  const key = await window.crypto.subtle.importKey(
    'spki',
    binaryDer.buffer,
    {
      name: 'RSA-OAEP',
      hash: 'SHA-256',
    },
    false,
    ['encrypt']
  );

  // 3. Encrypt
  const encoded = new TextEncoder().encode(plainPassword);
  const encrypted = await window.crypto.subtle.encrypt({ name: 'RSA-OAEP' }, key, encoded);

  // 4. Convert ArrayBuffer to Base64 string
  const base64Encrypted = btoa(String.fromCharCode(...new Uint8Array(encrypted)));

  return base64Encrypted;
}

export const useEmailWithOTPSignIn = (setAttempts: any) => {
  // const toast = useCustomToast();
  const [token, setToken] = useState<string | null>('');
  const [isLoading, setIsLoading] = useState(false);
  const { setTokensInStorage } = useSignIn();
  const { push } = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirectTo');
  const signInWithEmailAndOtp = async (email: string, password: string) => {
    setIsLoading(true);

    try {
      // const encryptPassword = (plainPassword: string): string | false => {
      //   const encryptor = new JSEncrypt();
      //   encryptor.setPublicKey(process.env.NEXT_PUBLIC_PASSWORD_ENCRYPT_KEY as string);
      //   return encryptor.encrypt(plainPassword);
      // };

      // const encrypted = await  encryptPassword(password);

      // if (!encrypted) {
      //   throw new Error('Password encryption failed');
      // }

      const res = await loginWithEmailAndOtp({
        email,
        password,
        preferredLanguage: 'english',
      });
      // if (process.env.NEXT_PUBLIC_SERVER_TYPE !== 'DEMO' || !email.startsWith('demo')) {
        if (res?.token && !res?.user?.userType) {
          toaster.create({
            title: 'An OTP is sent to your email, Please enter that to login. ' + res?.otp,
            type: 'success',
            duration: 5000,
          });
          setAttempts(res.attempts);
          push(routes.app.otpScreen(res.token, res.attempts, redirectTo ?? '/'));
        // } else {
        //   if (res?.message && (res.message === 'jwt expired' || res.message === 'invalid token')) {
        //     // push(`${routes.admin.login}?message=token expired`);
        //   }
        // }
      } else {
        // Check if user has a draft trip to process
        const { getDraftTrip } = await import('../_utils/processDraftTrips');
        const hasDraftTrip = getDraftTrip() !== null;
        await setTokensInStorage(res as any, hasDraftTrip);
      }
    } catch (error: any) {
      console.log(error);
      toaster.create({
        title: error.message,
        type: 'error',
        duration: 5000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (user: IRegisterUser) => {
    setIsLoading(true);
    const res = await registerUser(user);
    debugger
    if (res?.tokens) {
      toaster.create({
        title: 'Verification email has been sent to you. Please click on verify to confirm your authenticity. ',
        type: 'success',
        duration: 5000,
      });

      // Process drafts after registration
      await setTokensInStorage(res as any, true);
      
      push(routes.app.home);
    } else {
      toaster.create({
        title: res?.multiLangMessage ?? res?.message,
        type: 'error',
        duration: 5000,
      });
    }
    debugger
    setIsLoading(false);

    return res;
  };

  const verfiyEmailOtp = async (otp: string, token: string) => {
    setIsLoading(true);

    const user = await verifyEmailLogin({
      otp,
      token,
      preferredLanguage: 'english',
    });
    if (user?.message && (user.message === 'jwt expired' || user.message === 'invalid token')) {
      push(`${routes.admin.login}?message=token expired`);
    }
    // Check if user has a draft trip or booking to process
    const { getDraftTrip } = await import('../_utils/processDraftTrips');
    const { getBookingDraft } = await import('../_utils/processDraftBookings');
    const hasDraft = getDraftTrip() !== null || getBookingDraft() !== null;
    
    await setTokensInStorage(user, hasDraft);
    
    // Process booking draft if exists
    if (user?.user?.id) {
      const { processDraftBooking } = await import('../_utils/processDraftBookings');
      await processDraftBooking(user.user.id);
    }

    setIsLoading(false);

    return user;
  };

  const resendEmailOtp = async (token: string) => {
    const res = await resendEmailLoginOTP({ token });
    if (res?.message && res.message === 'jwt expired') {
      push(`${routes.admin.login}?message=token expired`);
    }
    if (!res) {
      return toaster.create({
        title: 'Something went wrong  while resending OTP ',
        type: 'success',
        duration: 5000,
      });
    } else {
      toaster.create({
        title: 'A new OTP is sent to your phone number, Please enter that to login. ',
        type: 'success',
        duration: 5000,
      });
      setAttempts(res.attempts);

      push(routes.app.otpScreen(res.token, res.attempts, redirectTo ?? '/'));
    }
  };

  return {
    signInWithEmailAndOtp,
    token,
    isLoading,
    register,
    setToken,
    verfiyEmailOtp,
    resendEmailOtp,
  };
};
