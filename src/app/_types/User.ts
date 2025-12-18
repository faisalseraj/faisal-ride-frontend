import { IApartmentComplex } from '../_services/apartmentComplex.service';

export interface ObjectType {
  [key: string]: string;
}

export type IUserType =
  | 'admin'
  | 'apartment-complex-owner'
  | 'tow-company-owner'
  | 'tow-company-employee'
  | 'apartment-complex-employee'
  | 'tow-company-manager'
  | 'apartment-complex-manager'
  | 'renter'
  | 'parking-spaces-provider-owner'
  | 'parking-spaces-provider-manager'
  | 'parking-spaces-provider-employee'
  | 'tow-requester';
export type UserType = IUserType;
export enum UserEnum {
  'admin',
  'apartment-complex-owner',
  'tow-company-owner',
  'tow-company-employee',
  'apartment-complex-employee',
  'tow-company-manager',
  'apartment-complex-manager',
  'renter',
  'parking-spaces-provider-owner',
  'parking-spaces-provider-manager',
  'parking-spaces-provider-employee',
}

export const USER_TYPE = [
  'admin',
  'apartment-complex-owner',
  'tow-company-owner',
  'tow-company-employee',
  'apartment-complex-employee',
  'tow-company-manager',
  'apartment-complex-manager',
  'renter',
  'parking-spaces-provider-owner',
  'parking-spaces-provider-manager',
  'parking-spaces-provider-employee',
  'tow-requester',
];

export const USER_TYPE_ManagerAndEmployees = [
  'tow-company-employee',
  'tow-company-manager',
  'apartment-complex-employee',
  'apartment-complex-manager',
  'renter',
  'parking-spaces-provider-owner',
  'parking-spaces-provider-manager',
  'parking-spaces-provider-employee',
];

export const USER_TYPE_OwnerAndRenter = [
  'apartment-complex-owner',
  'tow-company-owner',
  'renter',
  'parking-spaces-provider-owner',
];

export type ImageUploadResponse = { url: string; signedUrl: string };

export interface TokenPayload {
  token: string;
  expires: Date;
}

export interface AccessAndRefreshTokens {
  access: TokenPayload;
  refresh: TokenPayload;
}
export interface IUserWithTokens {
  user: User;
  tokens: AccessAndRefreshTokens;
  message?: string;
  multiLangMessage?: string;
  isImpersonated?: boolean;
}

export interface IOtpRequestResponse {
  message?: string;
  multiLangMessage?: string;

  status: number;
  error?: string;
}

export interface User {
  id?: string;
  _id?: string;
  firstName: string;
  lastName?: string;
  fullName?: string;
  email?: string;
  phoneNumber?: string;
  isSuperAdmin?: boolean;
  password: string;
  userType: IUserType;
  lastLogin: string;
  currentLogin: string;
  isVerified: boolean;
  isSuspended?: boolean;
  isArchived?: boolean;
  isTemporaryBlocked?: boolean;
  image?: string;
  temporaryBlockedTill?: string;
  country?: string;
  district?: string;
  address?: string;

  emailVerificationReminders?: {
    sentAt: string;
  }[];

  // applicable for client
  manualPosition?: {
    latitude: string | number;
    longitude: string | number;
  };
  preferredLanguage?: string;
  deviceToken?: string;
  deviceType?: string;
  socketId?: string;
  webToken?: string;
  isOnline?: boolean;
  avgRating?: string;
  // Rider Specific
  vehicle?: {
    make?: string;
    model?: string;
    year?: number;
    color?: string;
    licensePlate?: string;
    seats?: number;
  };
  ridePreferences?: {
    smokingAllowed?: boolean;
    petsAllowed?: boolean;
    musicAllowed?: boolean;
    chatPreference?: 'quiet' | 'friendly' | 'any';
    genderPreference?: 'male' | 'female' | 'any';
  };
  totalRides?: number;
  totalTripsPosted?: number;
  isDriverVerified?: boolean;
  driversLicense?: {
    number?: string;
    expiryDate?: string;
    isVerified?: boolean;
  };
  company?: {
    companyName: string;
    businessPhoneNumber?: string;
    businessEmail?: string;
    businessAddress?: string;
  };
  towCompany?: {
    companyName: string;
    employees?: string[];
    managers?: string[];
  };
  apartmentComplex?: string;
  apartmentId?: string;
  loggedInDevices: [];
  isDefaultPassword?: boolean;
  apartmentComplexes?: string[];
  towCompanyId?: string;
  suspendReason?: string;
  archiveReason?: string;
  notifications: {
    status: 'warning' | 'error' | 'success';
    text: string;
    timestamp: string;
  }[];
  licensePlates: {
    plate: string;
    stateShort: string;
    apartmentComplex: string;
  }[];
  myApartment?: IApartmentComplex[];
  apartment?: { apartmentComplex: string; apartmentId: string }[];
  occupants: IOccupant[];
  isTowOperator?: boolean;
  isPaidParkingSpaceProvider?: boolean;
  parkingDetails?: {
    charges: number;
    unit: 'hour';
    totalSpaces?: number;
    availabilityTimes?: [
      {
        from?: string;
        to?: string;
        day?: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
      }
    ];
  };
  driverBadgeNumber?: string;
  isEmailVerified?: boolean;
  isPhoneNumberVerified?: boolean;
}
export type IOccupant = {
  firstName: string;
  lastName: string;
  dob?: string;
  relation?: string;
  apartmentComplex?: string;
  _id?: string;
  apartmentId: string;
};
export type EmailReponse = {
  email: string;
  phoneNumber: string;
  fullName: string;
  id: string;
  slug?: string;
  uniqueLink?: string;
};
export type UserFilters = {
  archivedUsers: [boolean];
  suspendedMenustatus: [boolean];
  suspendedUsers: [boolean];
  temporaryBlocked: [boolean];
  verifiedUsers: [boolean];
  userTypes: [string];
  methodNames: [string];
  countries: [string];
  businessTypes: [string];
  businessStatuses: [string];
  countriesFilter: any;
};

export interface QueryResult {
  results: Document[];
  page: number;
  limit: number;
  totalPages: number;
  totalResults: number;
}

export interface UserCount {
  [key: string]: number;
}
