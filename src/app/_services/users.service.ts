import { IOtpRequestResponse, IUserType, IUserWithTokens, User } from '@/app/_types';
import { PaginatedResponse, call } from '.';

import { IContactSupportEmail } from '../_types/Email';
import { toaster } from '@/components/ui/toaster';

export const getUser = async (id: string) => {
  return await call<User>({
    method: 'GET',
    path: `v1/users/${id}`,
  });
};

export const getUserSelf = async () => {
  return await call<User & { code?: number; message?: string }>({
    method: 'GET',
    path: 'v1/self',
  });
};

export const syncLocation = async (data: any) => {
  return await call<User & { code?: number; message?: string }>({
    method: 'POST',
    path: 'v1/users/syncLocation',
    data,
  });
};

export const updateProfile = async (data: any) => {
  return await call<User & { code?: number; message?: string }>({
    method: 'PATCH',
    path: 'v1/self',
    data,
  });
};

export const getSignedUrl = async (fileName: string) => {
  return await call<{ signedUrl: string } & { code?: number; message?: string }>({
    method: 'GET',
    path: 'v1/self/getSignedUrl',
    query: { fileName },
  });
};

export const uploadImage = async (image: any) => {
  return await call<{ url: string }>({
    method: 'POST',
    path: 'v1/self/upload-image',
    // data: image,
    defaultHeaderType: 'multipart/form-data;',
    formData: image,
  });
};

export const login = async (data: { email: string; password: string; preferredLanguage: string }) => {
  return await call<IUserWithTokens>({
    method: 'POST',
    path: 'v1/auth/login',
    public: true,
    data,
  });
};

export const loginWithEmailAndOtp = async (data: { email: string; password: string; preferredLanguage: string }) => {
  return await call<{
    token: string;
    otp: string;
    message: string;
    multiLangMessage: string;
    attempts: number;
    user?: User;
  }>({
    method: 'POST',
    path: 'v1/auth/emailLogin',
    public: true,
    data,
  });
};

export interface IRegisterUser {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  userType: string;
}
export const registerUser = async (data: IRegisterUser) => {
  return await call<{
    tokens: string;
    otp: string;
    message: string;
    multiLangMessage: string;
    attempts: number;
  }>({
    method: 'POST',
    path: 'v1/auth/register',
    public: true,
    data: data as any,
  });
};

export const verifyEmailLogin = async (data: { otp: string; token: string; preferredLanguage: string }) => {
  return await call<IUserWithTokens>({
    method: 'POST',
    path: 'v1/auth/verifyEmailLogin',
    public: true,
    data,
  });
};

export const resendEmailLoginOTP = async (data: { token: string }) => {
  return await call<{
    token: string;
    otp: string;
    message: string;
    attempts: number;
  }>({
    method: 'POST',
    path: 'v1/auth/resendEmailLoginOTP',
    public: true,
    data,
  });
};

export const sendOtp = async (data: { phoneNumber: string; userType: string; preferredLanguage: string }) => {
  return await call<IOtpRequestResponse>({
    method: 'POST',
    path: 'v1/auth/sendOtp',
    public: true,
    data,
  });
};

export const phoneLogin = async (data: {
  phoneNumber: string;
  otp: string;
  userType: string;
  preferredLanguage: string;
  preventUpdatingPreferredLanguage: boolean;
}) => {
  return await call<IUserWithTokens>({
    method: 'POST',
    path: 'v1/auth/phoneLogin',
    public: true,
    data,
  });
};

export const logout = async (data: { refreshToken: string }) => {
  return await call<IUserWithTokens>({
    method: 'POST',
    path: 'v1/auth/logout',
    data,
  });
};

export const register = async (data: Partial<User>) => {
  return await call<{ message?: string; token?: string; error: 'string' }>({
    method: 'POST',
    path: 'v1/auth/register',
    data,
  });
};

export const forgotPassword = async (data: { email?: string }) => {
  if (!data.email) {
    toaster.create({ description: 'No email found', type: 'error' });
    return;
  }
  return call<{ message?: string; code?: number; multiLangMessage?: string }>({
    method: 'POST',
    path: `v1/auth/forgot-password`,
    data,
  });
};

export const resetPassword = async (data: { password: string; token: string }) => {
  const { password, token } = data;
  return call<{ message?: string; code?: number; multiLangMessage?: string }>({
    method: 'POST',
    path: `v1/auth/reset-password`,
    query: { token },
    data: { password },
  });
};

export const approveRejectPromoteDemote = async (data: { status: string; token: string }) => {
  return call<{ message?: string; code?: number; multiLangMessage?: string }>({
    method: 'POST',
    path: `v1/users/accept-reject-promote-demote`,
    query: data,
  });
};

export const verifyEmail = async (token: string, preferredLanguage?: string) => {
  return call({
    method: 'POST',
    path: `v1/auth/verify-email`,
    query: { token, preferredLanguage: preferredLanguage || 'english' },
  });
};

export const promoteDemoteUser = async (userId: string, comments?: string) => {
  return call({
    method: 'POST',
    path: `v1/users/promote-demote/${userId}`,
    data: { comments },
  });
};

export const updateUser = async (id: string, data: Partial<User>) => {
  return await call({
    method: 'PATCH',
    path: `v1/users/${id}`,
    data,
  });
};

export const sendContactSupportEmail = async (data: IContactSupportEmail) => {
  return call<{ message?: string; code?: number; multiLangMessage?: string }>({
    method: 'POST',
    path: `v1/email/sendContactSupportEmail`,
    data,
  });
};

export const sendResetPasswordEmail = async (data: IContactSupportEmail) => {
  return call<{ message?: string; code?: number; multiLangMessage?: string }>({
    method: 'POST',
    path: `v1/email/sendResetPasswordEmail`,
    data,
  });
};

export const sendVerificationEmail = async () => {
  return call<{ message?: string; code?: number; multiLangMessage?: string }>({
    method: 'POST',
    path: `v1/auth/send-verification-email`,
  });
};

export const queryUsersByType = async (userType: IUserType) => {
  return await call<PaginatedResponse<User>>({
    method: 'GET',
    path: `v1/users`,
    query: { userType: userType, limit: '100000', page: '1' },
  });
};

export const queryEmployeesAndManagers = async (query: any) => {
  return await call<PaginatedResponse<User>>({
    method: 'GET',
    path: `v1/users`,
    query,
  });
};

export const queryUsers = async (query: any) => {
  return await call<PaginatedResponse<User>>({
    method: 'GET',
    path: `v1/users`,
    query,
  });
};

export const queryAdmins = async () => {
  return await call<{ allAdmins: User[]; code: number; message: string }>({
    method: 'GET',
    path: `v1/super-admin`,
  });
};

export const updateAdmin = async (id: string, data: Pick<User, 'isSuperAdmin'>) => {
  return await call({
    method: 'PATCH',
    path: `v1/super-admin/${id}/change-role`,
    data,
  });
};

export const createAdmin = async (data: Partial<User>) => {
  return await call({
    method: 'POST',
    path: `v1/super-admin/create-admin`,
    data,
  });
};

export const getMyTowCompanyEmployee = async () => {
  return await call<PaginatedResponse<User>>({
    method: 'GET',
    path: `v1/users/get-my-tow-company-employees`,
  });
};

export const searchUsers = async (q: any, userTypeFilter: 'all' | 'tow-requester' | 'parking-spaces-provider-owner' | 'parking-spaces-provider-manager' | 'parking-spaces-provider-employee') => {
  return await call<{ myUsers: User[]; otherUsers: User[] }>({
    method: 'GET',
    path: `v1/users/searchUsers`,
    query: { q: encodeURI(q), userTypeFilter },
  });
};

export const setupPasswordAndName = async (data: any) => {
  return await call<User[]>({
    method: 'POST',
    path: `v1/auth/post-invitation/setup-account`,
    data,
  });
};

export const setupEmailAndPassword = async (data: { email: string; password: string }) => {
  return await call<{ message: string }>({
    method: 'POST',
    path: `v1/auth/setup-email-and-password`,
    data,
  });
};

export const setupPhoneAndPassword = async (data: { phoneNumber: string; password: string }) => {
  return await call<{ message: string; otp?: string }>({
    method: 'POST',
    path: `v1/auth/setup-phone-and-password`,
    data,
  });
};

export const sendPhoneVerificationOTP = async (phoneNumber?: string) => {
  return await call<{ message: string; otp?: string }>({
    method: 'POST',
    path: `v1/auth/send-phone-verification-otp`,
    data: { phoneNumber },
  });
};

export const verifyPhoneNumber = async (data: { phoneNumber?: string; otp: string }) => {
  return await call<{ message: string }>({
    method: 'POST',
    path: `v1/auth/verify-phone-number`,
    data,
  });
};

export interface AccountSetupTokenResponse {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    userType: string;
    isDefaultPassword: boolean;
    hasDummyEmail: boolean;
    hasDummyPhone: boolean;
    isSetupComplete: boolean;
  };
  tokens: {
    access: { token: string; expires: string };
    refresh: { token: string; expires: string };
  };
}

export const verifyAccountSetupToken = async (token: string) => {
  return await call<AccountSetupTokenResponse>({
    method: 'GET',
    path: `v1/auth/verify-account-setup-token/${token}`,
  });
};
