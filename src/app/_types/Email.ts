import { User } from './User';

export type IContactSupportEmail = {
  name: string;
  phoneNumber?: string;
  description: string;
  subject: string;
  email: string;
  preferredLanguage?: string;
};

export type SendResetPasswordEmail = {
  email: string;
};
