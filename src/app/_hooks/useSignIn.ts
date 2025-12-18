import { AccessAndRefreshTokens, IUserWithTokens, User } from '@/app/_types';
import { deleteCookie, getCookie, hasCookie, setCookie } from 'cookies-next/client';
import { useEffect, useState } from 'react';

import { JSEncrypt } from 'jsencrypt';
import { clearCookies } from '../_utils/clearCookies';
import { getRedirectToParam } from '../_utils/queryParams';
import { login } from '@/app/_services/users.service';
import { pick } from 'lodash';
import { publicEncrypt } from 'crypto';
import { routes } from '@/app/_routes/routes';
import { toaster } from '@/components/ui/toaster';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

export const useSignIn = () => {
  const router = useRouter();
  // const [token, setToken] = useState<string | null>('');
  // const [user, setUser] = useState<User | null>();
  const queryClient = useQueryClient();
  const [accessToken, setAccessToken] = useState<string | null>('');
  //   const checkAuth = async () => {
  //     // const tk = await localStorage.getItem('tokens');
  //     // const user = await localStorage.getItem('user');
  //     const tk = getCookie('token');
  //     const user = getCookie('user');
  // debugger
  //     console.log(tk, user, "xxxxx");
  //     if (user) {
  //       // setUser(JSON.parse(user));
  //     }
  //     if (tk) {
  //       const parsedToken = JSON.parse(tk) as unknown as AccessAndRefreshTokens;
  //       if (parsedToken.access) {
  //         setAccessToken(parsedToken.access.token);
  //       }
  //       // setToken(tk);
  //     }
  //   };
  //   useEffect(() => {
  //     checkAuth();
  //   }, []);

  const showToast = (message: string, status: 'error' | 'info' | 'warning' | 'success' | 'loading' | undefined = 'error') =>
    toaster.create({
      title: message,
      type: status,
      duration: 1000 * 10,
    });

  const redirectToHome = (user?: User) => {
    const redirectTo = getRedirectToParam(window.location.href);

    // If redirectTo is the landing page (/) or empty, redirect to user's dashboard
    if (!redirectTo || redirectTo === '/' || redirectTo === '') {
      // Redirect to appropriate dashboard based on user type
      switch (user?.userType) {
        case 'admin':
          router.replace('/dashboard');
          break;
        case 'apartment-complex-owner':
        case 'tow-company-owner':
        case 'tow-company-employee':
        case 'apartment-complex-employee':
        case 'tow-company-manager':
        case 'apartment-complex-manager':
        case 'renter':
        case 'parking-spaces-provider-owner':
        case 'parking-spaces-provider-manager':
        case 'tow-requester':
        case 'parking-spaces-provider-employee':
          router.replace('/dashboard');
          break;
        default:
          // Fallback to dashboard for unknown user types
          router.replace('/dashboard');
          break;
      }
    } else {
      // Use the provided redirectTo parameter
      router.replace(redirectTo);
    }
  };

  // const setTokensInStorage = async (user: IUserWithTokens | null) => {
  //   if (!user?.tokens && user?.message) {
  //     showToast(user?.message);
  //   } else {
  //     localStorage.clear();
  //     // queryClient.invalidateQueries(['self']);
  //     if (user?.tokens) {
  //       await localStorage.setItem('token', JSON.stringify(user.tokens));
  //     }

  //     if (user?.isImpersonated) {
  //       await localStorage.setItem('isImpersonated', `${user.isImpersonated}`);
  //     }
  //     if (user?.user) {
  //       await localStorage.setItem('user', JSON.stringify(user.user));
  //       checkAuth();
  //       queryClient.setQueryData(['self'], user.user);
  //       await redirectToHome(user.user);
  //     }
  //   }
  // };

  const setTokensInCookie = async (user: IUserWithTokens | null, processDrafts = false) => {
    if (!user?.tokens && user?.message) {
      showToast(user?.message);
    } else {
      await clearCookies();

      if (user?.tokens) {
        await setCookie('token', JSON.stringify(user.tokens));
      }

      if (user?.user) {
        setCookie(
          'user',
          JSON.stringify(
            pick(user.user, 'userType', 'isSuperAdmin', 'isTowOperator', 'isPaidParkingSpaceProvider', 'fullName')
          )
        );
        queryClient.setQueryData(['self'], user.user);
        
        setTimeout(async () => {
          // Process draft booking if exists (draft trips are handled by DraftTripHandler component)
          // This will redirect to trip page if booking draft exists, otherwise redirects to home
          let bookingProcessed = false;
          if (user.user?.id && processDrafts) {
            const { processDraftBooking } = await import('../_utils/processDraftBookings');
            bookingProcessed = await processDraftBooking(user.user.id);
          }
          
          // If booking was processed, it will redirect internally, otherwise redirect to home
          // Draft trips will be shown via DraftTripHandler component dialog
          if (!bookingProcessed) {
            await redirectToHome(user.user);
          }
        }, 500);
      }
    }
  };

  const setTokensInCookieOnly = async (user: IUserWithTokens | null) => {
    if (user?.tokens) {
      await clearCookies();

      if (user?.tokens) {
        await setCookie('token', JSON.stringify(user.tokens));
      }

      if (user?.user) {
        queryClient.setQueryData(['self'], user.user);

        setCookie(
          'user',
          JSON.stringify(
            pick(user.user, 'userType', 'isSuperAdmin', 'isTowOperator', 'isPaidParkingSpaceProvider', 'fullName')
          )
        );
      }
    }
  };

  const signIn = async (email: string, password: string) => {
    // const encryptPassword = (plainPassword: string): string | false => {
    //   const encryptor = new JSEncrypt();
    //   encryptor.setPublicKey(process.env.NEXT_PUBLIC_PASSWORD_ENCRYPT_KEY as string);
    //   return encryptor.encrypt(plainPassword);
    // };

    // const encrypted = encryptPassword(password);

    // if (!encrypted) {
    //   alert('Password encryption failed');
    //   return;
    // }

    const user = await login({
      email,
      password,
      preferredLanguage: 'english',
    });
    
    // Check if user has a draft trip to process
    const { getDraftTrip } = await import('../_utils/processDraftTrips');
    const hasDraftTrip = getDraftTrip() !== null;
    
    // setTokensInStorage(user);
    setTokensInCookie(user, hasDraftTrip);
    return user;
  };

  return {
    signIn,
    redirectToHome,
    // token,
    // setToken,
    setTokensInStorage: setTokensInCookie,
    showToast,
    setTokensInCookieOnly,
    // user,
    // accessToken,
  };
};
