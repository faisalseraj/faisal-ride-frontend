import { AccessAndRefreshTokens, User } from '@/app/_types';

import { clearCookies } from '../_utils/clearCookies';
import { getCookie } from 'cookies-next/client';
import { getCookie as getServerSideCookie } from 'cookies-next/server';
import { monitoredFetch } from '../_utils/apiInterceptor';
import omitBy from 'lodash/omitBy';
import { routes } from '../_routes/routes';

export * from '@/app/_types/User';

export type RegionPaginatedParams = {
  pageSize?: number;
  artRegionPageKey?: string;
  writingRegionPageKey?: string;
  pageNo?: number;
  status?: string;
};
export type PaginatedParams = {
  pageSize?: number;
  pageKey?: string;

  pageNo?: number;
  limit?: number;
  page?: number;
};

export type PaginationPureResponse = {
  limit?: number;
  page?: string;
  totalPages?: number;
  search?: string;
  totalResults?: number;
  filters?: any;
  isNested?: any;
};

export type PaginatedResponse<T> = PaginationPureResponse & {
  results: T[];
};

// export const filterQueryParams = (filters: any) => {
//   if (filters?.sortBy) {
//     addSortByToParamToUrl(filters?.sortBy); // addQueryParamToUrl()
//   } else {
//     const sortBy = getQueryParamFromUrl('sortBy');
//     if (sortBy) {
//       filters.sortBy = sortBy;
//     }
//   }
//   return {
//     ...omitBy(filters, (value) => !value || value == undefined)
//   };
// };

// export const paginatedQueryParams = (
//   { limit, page, search, filters }: PaginationPureResponse,
//   containsBoolean?: boolean
// ) => {
//   if (filters?.sortBy) {
//     addSortByToParamToUrl(filters?.sortBy); // addQueryParamToUrl()
//   } else {
//     const sortBy = getQueryParamFromUrl('sortBy');
//     if (sortBy) {
//       filters.sortBy = sortBy;
//     }
//   }
//   return {
//     ...{ limit: `${limit ?? 10}` },
//     ...{ page: `${page ?? 1}` },
//     ...(search ? { search: `${encodeURIComponent(search)}` } : {}),
//     ...omitBy(filters, (value) =>
//       containsBoolean ? value == undefined : !value || value == undefined
//     )
//   };
// };

export const call = async <T>(options: {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  path: string;
  query?: Record<string, string>;
  data?: Record<string, unknown> | FormData;
  public?: boolean;
  formData?: FormData;
  defaultHeaderType?: string;
  noHeaders?: boolean;
  appendApiKey?: boolean;
  serverSide?: boolean;
  isCompletePath?: boolean;
  additionalHeaders?: any;
  noAuthCheck?: boolean;
}): Promise<T | null> => {
  const headers = new Headers();
  if (!options?.noHeaders) {
    headers.append('Content-Type', options?.defaultHeaderType ?? 'application/json');
  }

  if (options.additionalHeaders) {
    options.additionalHeaders(headers);
  }

  try {
    // const isImpersonated = localStorage.getItem('isImpersonated');
    // const loggedInUser = localStorage.getItem('loggedInUser');
    // if (options?.public) {
    headers?.append('x-api-key', process.env.NEXT_PUBLIC_API_KEY as string);
    // }
    // if (isImpersonated) {
    //   headers.append('x-impersonated', 'true');
    // }
    // if (loggedInUser) {
    //   const user = JSON.parse(loggedInUser) as unknown as User;
    //   headers.append('x-impersonated-by', user?._id);
    // }
    if (!options.public) {
      let accessToken = '';
      try {
        const idToken = getCookie('token');
        // const idToken = await localStorage.getItem('token');
        if (idToken) {
          const token = JSON.parse(idToken) as unknown as AccessAndRefreshTokens;
          if (token?.access) {
            accessToken = token.access.token;
          }
        }
      } catch (e) {
        console.log(e, 'eeeeeee');
        // localStorage.clear();
        clearCookies();
        if (!options.serverSide) throw new Error('SOMETHING WENT WRONG WHILE FETCHING REFRESH TOKEN');
      }
      headers.append('Authorization', `Bearer ${accessToken}`);
    }

    const method = options.method ?? 'GET';

    const url = options?.isCompletePath
      ? options?.path
      : `${process.env.NEXT_PUBLIC_API_URL}/${options.path}${
          options.query ? `?${new URLSearchParams(options.query).toString()}` : ''
        }`;

    const body = options.data ? JSON.stringify(options.data) : undefined;

    const res = await monitoredFetch(url, {
      mode: 'cors',
      method,
      headers,
      body: options?.formData ? options.formData : body,
    });

    if (res.status === 204) {
      return null;
    }
    if (res.status === 401 && !options?.noAuthCheck) {
      if (!options?.serverSide) {
        if (window?.location?.href?.includes('/auth/')) {
        } else {
          // localStorage.clear();
          clearCookies();

          window.location.href = routes.admin.login;
        }
      }
    }

    const resData = await res?.json();
    if (
      resData.code === 400 ||
      resData.code === 404 ||
      resData.code === 500 ||
      resData.code === 403 ||
      resData.code === 409 ||
      resData.code === 502
    ) {
      if (!options.serverSide) throw Error(resData.message);
    }

    return resData ?? null;
  } catch (err) {
    console.log(err);
    // Auth.currentSession throws undefined errors when calling Auth.currentSession when not authenticated...
    if (err === undefined) throw new Error('ERR_UNKNOWN_ERROR_CALLING_ENDPOINT');

    throw err;
  }
};
