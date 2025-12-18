import { getCookie, setCookie } from 'cookies-next/client';
import { useCallback, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { clearCookies } from '../_utils/clearCookies';
import { getUserSelf } from '@/app/_services/users.service';
import { pick } from 'lodash';
import { toaster } from '@/components/ui/toaster';

let number = 0;
const excludingScreens = ['/auth/sign-in', '/tow-invite', '/404', '/auth/signout', '/account-setup', '/schedule-trip', 'auth/register', '/trips'];

export const useSelf = () => {
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const isPathSkipable = excludingScreens.filter((screen) => pathname.includes(screen));
  const isLandingPage = pathname === '/';
  const { isLoading, isFetching, isSuccess, isError, data, error, refetch, isRefetching } = useQuery({
    queryKey: ['self'],
    queryFn: async () => await getUserSelf(isPathSkipable.length > 0),

    staleTime: Infinity,
    enabled: !isLandingPage,
  });
  const onSuccess = useCallback(async () => {
    const response = data as any;

    if (data) {
      if (
        getCookie('user') !==
        JSON.stringify(pick(data, 'userType', 'isSuperAdmin', 'isTowOperator', 'isPaidParkingSpaceProvider'))
      ) {
        setCookie(
          'user',
          JSON.stringify(pick(data, 'userType', 'isSuperAdmin', 'isTowOperator', 'isPaidParkingSpaceProvider', 'fullName'))
        );
      }
    }
    if (!isPathSkipable.length && !isLandingPage) {
      number += 1;
      //
      if (response?.code === 403 && number === 1 && !response?.isTemporaryBlocked) {
        toaster.create({
          title: response?.message,
          type: 'error',
          duration: 4000,
        });
      }
      if ((response?.code === 401 || response?.isTemporaryBlocked) && number === 1) {
        toaster.create({
          title: response?.message
            ? response?.message
            : response?.isTemporaryBlocked
            ? 'Your account is temporary blocked'
            : 'Please authenticate',
          type: 'error',
          duration: 4000,
        });

        clearCookies();
        try {
          if (queryClient.invalidateQueries) {
            queryClient.invalidateQueries();
          }
        } catch (e) {
          console.log(e);
        }
      }
    }
  }, [data, isPathSkipable.length, queryClient]);

  useEffect(() => {
    if (isSuccess) {
      onSuccess();
    }
  }, [isSuccess, onSuccess]);

  const refreshSelf = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['self'] });
  }, [queryClient]);

  return {
    selfLoading: isLoading || isRefetching,
    selfFetching: isFetching,
    selfOnlyLoading: isLoading,
    self: {...data, id: data?._id},
    refetch: refetch,
    selfError: error,
    refreshSelf,
  };
};

export const getSelfFromCookies = () => {
  const idToken = getCookie('token');
  const user = getCookie('user');
  return {
    self: user ? JSON.parse(user) : {},
    token: idToken ? JSON.parse(idToken) : {},
  };
};
