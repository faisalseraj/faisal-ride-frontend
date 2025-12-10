import { IUserWithTokens, PaginatedResponse, call } from '.';

// New interfaces for nested documents
export interface ILocation {
  address: string;
  city?: string;
  state?: string;
  zip?: string;
  lat?: string | null;
  lng?: string | null;
  miles?: string;
}

export interface IChargeItem {
  quantity?: number | null;
  price?: number | null;
}

export interface ICharges {
  unloadedEnrouteMileage?: IChargeItem;
  loadedHookedMileage?: IChargeItem;
  impoundFee?: IChargeItem;
  privatePropertyTowFee?: IChargeItem;
  notificationFee?: IChargeItem;
  dailyImpoundRate?: IChargeItem;
  // Consent-based tow fee (manually adjustable, only used for Consent tow type)
  consentTowFee?: number;
  subTotal?: number | null;
}

export interface ITowRequest {
  requestCreatedBy: string;
  requesterName: string;
  requesterEmail: string;
  reminders?: string[];
  sentTo?: string;

  licensePlates: {
    plateText: string;
    croppedImage: string;
    completeImage: string;
  }[];

  requesterPhoneNumber: string;
  vehicleYear?: string; // switched to string
  vehicleMake?: string;
  vehicleModel?: string;
  vehicleColor?: string;
  vehicleType?: string;
  driveType?: string;
  vin: string; // required
  odometer?: string; // switched to string
  stockNumber?: string;
  hasKeys?: boolean;
  keysLocation?: string;

  towType?: string;
  invoiceNumber?: string;
  jurisdiction?: string;
  driverBadgeNumber?: string;
  truckNumber?: string;
  eta?: string; // ISO string
  impoundDate?: string;
  inventoryDate?: string;
  vehicleSecuredDate?: string;
  accountNotes?: string;
  impoundNotes?: string;
  gateCode?: string;

  charges?: ICharges;

  location: ILocation;
  destination: ILocation;
  towOperatorLocation?: ILocation; // <-- Added

  towCompanyId: string;
  assignedTo?: string;
  assignedToEmail?: string;
  assignedToName?: string;
  assignedBy?: string;
  assignedByEmail?: string;
  assignedByName?: string;
  towAssignedAt?: string; // Timestamp when tow was assigned to operator
  createdAt: string;
  id: string;
  _id?: string; // MongoDB document ID
  status:
    | 'PENDING_PSP_APPROVAL'
    | 'PENDING_ASSIGNMENT'
    | 'ASSIGNED'
    | 'ACCEPTED'
    | 'IN_PROGRESS'
    | 'COMPLETED'
    | 'CANCELLED';
  isVehiclePickedUp?: boolean;
}

export const queryTowRequests = async (query: any) => {
  return await call<PaginatedResponse<ITowRequest>>({
    method: 'GET',
    path: `v1/tow-request`,
    query: { ...query },
  });
};

export const assignToTowOperator = async (data: any) => {
  return await call<ITowRequest>({
    method: 'POST',
    path: `v1/tow-request/assignTow`,
    data,
  });
};

export const forceAssignToTowOperator = async (data: any) => {
  return await call<ITowRequest>({
    method: 'POST',
    path: `v1/tow-request/forceAssignTow`,
    data,
  });
};

export const createTowRequest = async (data: any) => {
  return await call<ITowRequest>({
    method: 'POST',
    path: `v1/tow-request`,
    data,
  });
};

export const updateTowRequest = async (id: string, data: any) => {
  return await call<ITowRequest>({
    method: 'PATCH',
    path: `v1/tow-request/${id}`,
    data,
  });
};

export const getTowRequestById = async (id: string) => {
  return await call<ITowRequest>({
    method: 'GET',
    path: `v1/tow-request/${id}`,
  });
};



export const getTowRequestsIDs = async () => {
  return await call<{ _id: string; status: string }[]>({
    method: 'GET',
    path: `v1/tow-request/getTowRequestsIDs`,
  });
};

export const updateTowRequestStatus = async (data: any) => {
  return await call<ITowRequest>({
    method: 'POST',
    path: `v1/tow-request/updateTowRequestStatus`,
    data,
  });
};

export const followUpTowRequest = async (data: any) => {
  return await call<ITowRequest>({
    method: 'POST',
    path: `v1/tow-request/followUpTowRequest`,
    data,
  });
};

export const getNextInvoiceNumber = async () => {
  return await call<{ invoiceNumber: string }>({
    method: 'GET',
    path: `v1/tow-request/getNextInvoiceNumber`,
  });
};

export const oneTimeLink = async (data: { 
  email: string; 
  phoneNumber: string; 
  otherInfo?: any; 
  passkey?: string;
  contactMethod?: 'email' | 'phone';
}) => {
  return await call<ITowRequest>({
    method: 'POST',
    path: `v1/tow-request/oneTimeInviteLink`,
    data,
  });
};

export const validateInviteToken = async (token: string) => {
  return await call<IUserWithTokens & { redirectLink: string }>({
    method: 'POST',
    path: `v1/tow-request/verifyOneTimeLink/${token}`,
  });
};

export const validateReferer = async (refererId: string) => {
  return await call<{ isValid: boolean; referer?: { id: string; userType: string; fullName?: string; email?: string } }>({
    method: 'GET',
    path: `v1/tow-request/validate-referer/${refererId}`,
  });
};

// export const checkGraceTime = async (token: string) => {
//   return await call<{
//     status: string;
//     message: string;
//     expiredAt: Date;
//     remainingMs?: never;
//     expiresAt?: never;
//     autoRedirect?: boolean;
//   }>({
//     method: 'POST',
//     path: `v1/tow-request/checkGraceTime/${token}`,
//   });
// };

export const discardInviteToken = async (token: string) => {
  return await call<{
    status: string;
    message: string;
    expiredAt: Date;
    remainingMs?: never;
    expiresAt?: never;
  }>({
    method: 'POST',
    path: `v1/tow-request/discardCrossCompanyTransfer/${token}`,
  });
};

export const reassignTowRequest = async (towRequestId: string, newOperatorId: string) => {
  return await call<ITowRequest>({
    method: 'POST',
    path: `v1/tow-request/${towRequestId}/reassign`,
    data: { newOperatorId },
  });
};

export const assignTowToSelf = async (towRequestId: string) => {
  return await call<ITowRequest>({
    method: 'POST',
    path: `v1/tow-request/${towRequestId}/assignToSelf`,
  });
};

export const updateLiveLocation = async (towRequestId: string, liveLocation: any) => {
  return await call<ITowRequest>({
    method: 'POST',
    path: `v1/tow-request/${towRequestId}/live-location`,
    data: { liveLocation },
  });
};

export const markVehiclePickedUp = async (towRequestId: string) => {
  return await call<ITowRequest>({
    method: 'POST',
    path: `v1/tow-request/${towRequestId}/mark-picked-up`,
  });
};

export const getTowRequestStatusCounts = async () => {
  const response = await call<{
    message: string;
    data: {
      PENDING_ASSIGNMENT: number;
      PENDING_PSP_APPROVAL: number;
      ASSIGNED: number;
      ACCEPTED: number;
      IN_PROGRESS: number;
      COMPLETED: number;
      CANCELLED: number;
      total: number;
    };
    code: number;
  }>({
    method: 'GET',
    path: `v1/tow-request/dashboard/status-counts`,
  });
  
  return response?.data || null;
};
interface PendingAssignmentResponse {
  success: boolean;
  message: string;
  data: any | null;
}
export const getPendingAssignment = () => {
  return call<PendingAssignmentResponse>({
    method: 'GET',
    path: `v1/tow-request/pending-assignment`,
  });
};

interface MostRecentActiveTowRequestResponse {
  success: boolean;
  message: string;
  data: ITowRequest | null;
}

export const getMostRecentActiveTowRequest = () => {
  return call<MostRecentActiveTowRequestResponse>({
    method: 'GET',
    path: `v1/tow-request/most-recent-active`,
  });
};

export interface TowRequestCountAndLimit {
  count: number;
  limit: number;
  remaining: number;
  hasActiveSubscription: boolean;
  periodStart?: string;
  periodEnd?: string;
  tierName?: string;
}

export const getTowRequestCountAndLimit = async () => {
  const response = await call<{
    message: string;
    data: TowRequestCountAndLimit;
    code: number;
  }>({
    method: 'GET',
    path: `v1/tow-request/count-and-limit`,
  });
  
  return response?.data || null;
};

export const downloadInvoicePDF = async (towRequestId: string): Promise<Blob> => {
  const { getCookie } = await import('cookies-next/client');
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  const url = `${apiUrl}/v1/tow-request/${towRequestId}/invoice/pdf`;

  // Get token from cookie (same way as call function does)
  let accessToken = '';
  try {
    const idToken = getCookie('token');
    if (idToken) {
      const token = JSON.parse(idToken as string) as { access?: { token: string } };
      if (token?.access?.token) {
        accessToken = token.access.token;
      }
    }
  } catch (e) {
    console.error('Error getting token:', e);
    throw new Error('Authentication required');
  }

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'x-api-key': process.env.NEXT_PUBLIC_API_KEY || '',
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to download invoice: ${response.statusText} - ${errorText}`);
  }

  return await response.blob();
};

export const emailInvoicePDF = async (towRequestId: string): Promise<{ message: string; sentTo: string }> => {
  const { getCookie } = await import('cookies-next/client');
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  const url = `${apiUrl}/v1/tow-request/${towRequestId}/invoice/email`;

  // Get token from cookie (same way as call function does)
  let accessToken = '';
  try {
    const idToken = getCookie('token');
    if (idToken) {
      const token = JSON.parse(idToken as string) as { access?: { token: string } };
      if (token?.access?.token) {
        accessToken = token.access.token;
      }
    }
  } catch (e) {
    console.error('Error getting token:', e);
    throw new Error('Authentication required');
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'x-api-key': process.env.NEXT_PUBLIC_API_KEY || '',
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to send invoice email: ${response.statusText} - ${errorText}`);
  }

  return await response.json();
};

// Recent license plate interface
export interface IRecentLicensePlate {
  plateText: string;
  croppedImage: string; // unsigned S3 key
  completeImage: string; // unsigned S3 key
  signedCroppedImage?: string;
  signedCompleteImage?: string;
  vehicleInfo?: string;
  createdAt?: string;
}

// Get recent license plates from user's tow requests
export const getRecentLicensePlates = async (limit: number = 10) => {
  const response = await call<{
    message: string;
    data: IRecentLicensePlate[];
    code: number;
  }>({
    method: 'GET',
    path: `v1/tow-request/recent-license-plates`,
    query: { limit: limit.toString() },
  });
  
  return response?.data || [];
};

// Pending tow invite interface
export interface IPendingTowInvite {
  token: string;
  inviterId: string;
  inviterName?: string;
  towCompanyId: string;
  towCompanyName?: string;
  createdAt: string;
  expiresAt: string;
}

// Get pending tow invites for current user
export const getPendingTowInvites = async () => {
  const response = await call<{
    message: string;
    data: IPendingTowInvite[];
    code: number;
  }>({
    method: 'GET',
    path: `v1/tow-request/pending-invites`,
  });
  
  return response?.data || [];
};

// Sent tow invite interface (for tow managers/owners)
export interface ISentTowInvite {
  token: string;
  inviteeEmail?: string;
  inviteePhone?: string;
  inviteeName?: string;
  towCompanyId?: string;
  contactMethod?: 'email' | 'phone';
  createdAt: string;
  expiresAt: string;
}

// Get sent tow invites by current user
export const getSentTowInvites = async () => {
  const response = await call<{
    message: string;
    data: ISentTowInvite[];
    code: number;
  }>({
    method: 'GET',
    path: `v1/tow-request/sent-invites`,
  });
  
  return response?.data || [];
};

// Revoke a tow invite (by the inviter/manager)
export const revokeTowInvite = async (token: string) => {
  const response = await call<{
    message: string;
    code: number;
  }>({
    method: 'POST',
    path: `v1/tow-request/revoke-invite/${token}`,
  });
  
  return response;
};

export const resendTowInvite = async (token: string) => {
  const response = await call<{
    message: string;
    code: number;
  }>({
    method: 'POST',
    path: `v1/tow-request/resend-invite/${token}`,
  });
  
  return response;
};

// Reject/decline a tow invite (by the invitee)
export const rejectTowInvite = async (token: string) => {
  const response = await call<{
    message: string;
    code: number;
  }>({
    method: 'POST',
    path: `v1/tow-request/reject-invite/${token}`,
  });
  
  return response;
};
