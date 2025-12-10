import { call } from '.';

export const subscribeToPushNotiification = async (data: any) => {
  return await call({
    method: 'POST',
    path: `v1/push-subscription/subscribe`,
    data,
  });
};
