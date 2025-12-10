import { call } from '.';

export const requestOTPForEmailChange = async (data: any) => {
  return await call({
    method: 'POST',
    path: `v1/auth/request-otp-for-email-change-v2`,
    data,
  });
};

export const changeEmail = async (data: any) => {
  return await call({
    method: 'POST',
    path: `v1/users/change-email-v2`,
    data,
  });
};
