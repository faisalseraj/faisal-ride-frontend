import { PaginatedResponse, call } from '.';
export interface IApartmentComplex {
  apartmentComplexName: string;
  location: {
    lat: string;
    lng: string;
  };
  totalParkingSpaces?: number;
  maxApartments?: number;
  availableParkingSpaces?: number;
  employees: string[];
  users: {
    id: string;
    slotNumber: number;
    slotId: number;
  };
}

export interface ICompany {
  companyName: string;
  userId: string;
  apartmentComplexes: IApartmentComplex[];
}
export const createUser = async (data: any) => {
  return await call({
    method: 'POST',
    path: `v1/users`,
    data,
  });
};

export const createOccupant = async (data: any) => {
  return await call({
    method: 'POST',
    path: `v1/users/renter/occupant`,
    data,
  });
};

export const updateOccupant = async (data: any) => {
  return await call({
    method: 'PATCH',
    path: `v1/users/renter/occupant`,
    data,
  });
};

export const deleteOccupant = async (data: any) => {
  return await call({
    method: 'DELETE',
    path: `v1/users/renter/occupant`,
    data,
  });
};

export const attachOccupantToApartment = async (data: any) => {
  return await call({
    method: 'POST',
    path: `v1/users/renter/occupant/attach`,
    data,
  });
};

export const addUpdateDeleteLicenseRenter = async (apartmentComplex: string, apartmentId: string, data: any) => {
  return await call({
    method: 'PATCH',
    path: `v1/apartmentComplex/${apartmentComplex}/apartment/${apartmentId}`,
    data,
  });
};

export const attachLicense = async (data: {
  apartmentComplexId: string;
  apartmentId: string;
  licenseId: string;
  renterId: string;
}) => {
  return await call({
    method: 'POST',
    path: `v1/apartmentComplex/attachExistingLicense`,
    data,
  });
};

export const queryCompanies = async (query: any, userType:string) => {
  return await call<PaginatedResponse<ICompany>>({
    method: 'GET',
    path: `v1/users`,
    query: { ...query, userType },
  });
};

export const resendverificationLink = async (data: any) => {
  return await call({
    method: 'POST',
    path: `v1/users/resend-verification-link`,
    data,
  });
};

export const updateUserStatus = async (id: string, data: any) => {
  return await call({
    method: 'PATCH',
    path: `v1/users/updateUserStatus/${id}`,
    data,
  });
};
