import { call } from '.';

export interface PasskeyData {
  id: string;
  _id: string;
  pspId: string;
  towCompanyId: string;
  passkey: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePasskeyData {
  pspId: string;
  towCompanyId: string;
  passkey: string;
}

export interface ValidatePasskeyData {
  pspId: string;
  towCompanyId: string;
  passkey: string;
}

export interface PasskeyValidationResponse {
  isValid: boolean;
}

export interface PasskeyRequirementResponse {
  requiresPasskey: boolean;
}

// Create a new passkey
export const createPasskey = async (data: CreatePasskeyData): Promise<PasskeyData> => {
  const response = await call<{ success: boolean; data: PasskeyData }>({
    method: 'POST',
    path: 'v1/passkey',
    data: data as any,
  });
  return response?.data!;
};

// Validate a passkey
export const validatePasskey = async (data: ValidatePasskeyData): Promise<PasskeyValidationResponse> => {
  const response = await call<{ success: boolean; data: PasskeyValidationResponse }>({
    method: 'POST',
    path: 'v1/passkeys/validate',
    data: data as any,
  });
  return response?.data!;
};

// Check if PSP requires passkey
export const checkPasskeyRequirement = async (pspId: string, towCompanyId: string): Promise<PasskeyRequirementResponse> => {
  const response = await call<{ success: boolean; data: PasskeyRequirementResponse }>({
    method: 'GET',
    path: `v1/passkeys/check-requirement/${pspId}?towCompanyId=${towCompanyId}`,
  });
  return response?.data!;
};

// Get passkey for a specific PSP-TowCompany pair
export const getPasskey = async (pspId: string, towCompanyId: string): Promise<PasskeyData> => {
  const response = await call<{ success: boolean; data: PasskeyData }>({
    method: 'GET',
    path: `v1/passkey?pspId=${pspId}&towCompanyId=${towCompanyId}`,
  });
  return response?.data!;
};

// Get all passkeys for a PSP
export const getPasskeysForPSP = async (pspId: string): Promise<PasskeyData[]> => {
  const response = await call<{ success: boolean; data: PasskeyData[] }>({
    method: 'GET',
    path: `v1/passkeys/psp/${pspId}`,
  });
  return response?.data!;
};

// Get all passkeys for a tow company
export const getPasskeysForTowCompany = async (towCompanyId: string): Promise<PasskeyData[]> => {
  const response = await call<{ success: boolean; data: PasskeyData[] }>({
    method: 'GET',
    path: `v1/passkeys/tow-company/${towCompanyId}`,
  });
  return response?.data || [];
};

// Delete a passkey
export const deletePasskey = async (pspId: string, towCompanyId: string): Promise<void> => {
  await call({
    method: 'DELETE',
    path: 'v1/passkey',
    data: { pspId, towCompanyId },
  });
};
