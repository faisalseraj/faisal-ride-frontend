import { PaginatedResponse, call } from '.';

import { User } from '@/app/_types';

export const getNewUserById = async (id: string) => {
  return await call<User & { code?: number; message?: string }>({
    method: 'GET',
    path: `v1/new-user/${id}`,
  });
};

export const approveRejectUser = async (data: any) => {
  return await call<User & { code?: number; message?: string }>({
    method: 'POST',
    path: `v1/new-user/approve-reject-user`,
    data,
  });
};

export const createNewUser = async (data: any) => {
  return await call({
    method: 'POST',
    path: `v1/new-user`,
    data,
  });
};

export const queryUnapprovedUsers = async (query: any) => {
  return await call<PaginatedResponse<User>>({
    method: 'GET',
    path: `v1/new-user`,
    query,
  });
};

export const deleteUnapprovedUser = async (id: any) => {
  return await call({
    method: 'DELETE',
    path: `v1/new-user/${id}`,
  });
};
