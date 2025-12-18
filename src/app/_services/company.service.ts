import { PaginatedResponse, call } from '.';

export interface ICompany {
  companyName: string;
  userId: string;
}

export const queryCompanies = async (query: any, userType: string) => {
  return await call<PaginatedResponse<ICompany>>({
    method: 'GET',
    path: `v1/users`,
    query: { ...query, userType },
  });
};

export const resendverificationLink = async (data: any) => {
  return await call({
    method: 'POST',
    path: `v1/users/resend-verification-link`,
    data,
  });
};

export const updateUserStatus = async (id: string, data: any) => {
  return await call({
    method: 'PATCH',
    path: `v1/users/updateUserStatus/${id}`,
    data,
  });
};

export const createUser = async (data: any) => {
  return await call({
    method: 'POST',
    path: `v1/users`,
    data,
  });
};
