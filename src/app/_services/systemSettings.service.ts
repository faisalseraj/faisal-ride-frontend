import { call } from '.';
export const createSystemSettings = async (data: any) => {
  return await call({
    method: 'POST',
    path: `v1/system-settings`,
    data,
  });
};

export const updateSystemSettings = async (data: any) => {
  return await call({
    method: 'PATCH',
    path: `v1/system-settings`,
    data,
  });
};

export const getSystemSettings = async () => {
  return await call<any>({
    method: 'GET',
    path: `v1/system-settings`,
  });
};
