import { deleteCookie } from 'cookies-next/client';

export const clearCookies = async () => {
 await deleteCookie('token');
  await deleteCookie('user');
};
