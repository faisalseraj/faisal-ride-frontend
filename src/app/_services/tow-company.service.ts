import { PaginatedResponse, call } from '.';

export const queryTowCompanies = async (query: any) => {
  return await call<PaginatedResponse<any>>({
    method: 'GET',
    path: `v1/users`,
    query: { ...query, userType: 'tow-company-owner' },
  });
};
