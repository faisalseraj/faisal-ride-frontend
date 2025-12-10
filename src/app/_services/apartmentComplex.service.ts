import { PaginatedResponse, User, call } from '.';
export interface IApartmentComplex {
  apartmentComplexName: string;
  user: string; // the apartment complex manager id
  location: {
    lat: string;
    lng: string;
  };
  totalParkingSpaces?: number;
  maxApartments?: number;
  availableParkingSpaces?: number;
  employees?: string[];
  managers?: string[];
  users?: {
    id: string;
    slotNumber: number;
    slotId: number;
  };
  licensePlates?: {
    plate: string;
    // stateFull: string;
    stateShort: string;
  }[];
  allowApartments?: 'on' | 'off';
  apartments?: IApartment[];
  licensePlateLimitPerRenter?: number;
  renewalContractTime?: string;
  id?: string;
  _id?: string;
}
export interface IApartment {
  id?: string;
  _id?: string;
  apartmentNumber: string;
  maxOccupantsAllowed?: number;
  maxRentersAllowed?: number;
  licensePlates: {
    plate: string;
    // stateFull: string;
    stateShort: string;
  }[];
  renter?: string;
}
export const createApartmentComplex = async (data: any) => {
  return await call({
    method: 'POST',
    path: `v1/apartmentComplex`,
    data,
  });
};

export const updateApartmentComplex = async (id: string, data: any) => {
  return await call({
    method: 'PATCH',
    path: `v1/apartmentComplex/${id}`,
    data,
  });
};

export const createNewApartment = async (id: string, data: any) => {
  return await call({
    method: 'POST',
    path: `v1/apartmentComplex/${id}/apartment`,
    data,
  });
};

export const updateAnApartment = async (id: string, data: any) => {
  return await call({
    method: 'PATCH',
    path: `v1/apartmentComplex/apartment/update/${id}`,
    data,
  });
};

export const addLicensesToApartmentComplex = async (data: any) => {
  return await call({
    method: 'POST',
    path: `v1/apartmentComplex/addLicensesToApartmentComplex`,
    data,
  });
};

export const deleteLicenseFromApartmentComplex = async (data: any) => {
  return await call({
    method: 'POST',
    path: `v1/apartmentComplex/removeLicenseFromApartmentComplex`,
    data,
  });
};

export const queryCompanies = async (query: any) => {
  return await call<PaginatedResponse<IApartmentComplex>>({
    method: 'GET',
    path: `v1/apartmentComplex`,
    query: query,
  });
};

export const listApartmentComplexes = async () => {
  return await call<{ results: Array<IApartmentComplex> }>({
    method: 'GET',
    path: `v1/apartmentComplex/listApartmentComplexes`,
  });
};


export const listTowCompanies = async () => {
  return await call<{ results: Array<any> }>({
    method: 'GET',
    path: `v1/users/listTowCompanies`,
  });
};
export const listApartment = async (id: string) => {
  return await call<IApartmentComplex>({
    method: 'GET',
    path: `v1/apartmentComplex/listApartments/${id}`,
  });
};

export const queryApartmentComplexes = async (page: number, limit: number, search?: string, filters: any = {}) => {
  return await call<{ results: Array<IApartmentComplex> }>({
    method: 'GET',
    path: `v1/apartmentComplex`,
    query: {
      page: `${page}`,
      limit: limit.toString(),
      ...(search ? { search } : {}),
      ...filters,
    },
  });
};

export const getRentersByApartmentId = async (apartmentId: string) => {
  return await call<{ renter: User; apartment: IApartment }[]>({
    method: 'GET',
    path: `v1/apartmentComplex/apartment/${apartmentId}/renters`,
  });
};

export const removeRenterFromApartment = async (apartmentId: string, renterId: string) => {
  return await call<{ renter: User; apartment: IApartment }[]>({
    method: 'DELETE',
    path: `v1/apartmentComplex/apartment/${apartmentId}/renter/${renterId}`,
  });
};

export const attachRenterToApartment = async (data: {
  apartmentId: string;
  renterId: string;
  apartmentComplexId: string;
}) => {
  return await call<{ renter: User; apartment: IApartment }[]>({
    method: 'POST',
    path: `v1/apartmentComplex/attachRenterToApartment`,
    data,
  });
};

export interface ApartmentComplexStatus {
  status: 'active' | 'warning' | 'inactive' | 'error';
  message: string;
  metrics: {
    activeBookings: number;
    pendingTowRequests: number;
    totalParkingSpaces: number;
    availableParkingSpaces: number;
    utilizationRate: string;
  };
  lastChecked: string;
}

export const getApartmentComplexStatus = async (complexId: string) => {
  return await call<ApartmentComplexStatus>({
    method: 'GET',
    path: `v1/apartmentComplex/${complexId}/status`,
  });
};
