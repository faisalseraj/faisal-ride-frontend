import { PaginatedResponse, User, call } from '.';

export interface IBookParking {
  parkingProviderId: string;
  id?: string;
  _id?: string;
  bookedById: User;
  parkingStartTime: string;
  parkingEndTime?: string;
  parkingTime: number;
  payableCharges?: number;
  status: 'ONGOING' | 'COMPLETED';
  licensePlate: string;
  parkingDetails: {
    charges: number;
    unit: string;
  };
  previousBookingIds?: IBookParking[];
  nextBookingId?: IBookParking;
}
export const generateParkingQRCode = async (id: string) => {
  return await call<{ qrcode: string }>({
    method: 'POST',
    path: `v1/users/generateParkingQRCode/${id}`,
  });
};

export const bookParkingSpace = async (data: any) => {
  return await call<{ bookParking: { id: string } }>({
    method: 'POST',
    path: `v1/book-parking`,
    data,
  });
};

export const updateBooking = async (id: string, data: any) => {
  return await call<{ _id: string }>({
    method: 'PATCH',
    path: `v1/book-parking/${id}`,
    data,
  });
};

export const getBookParkingById = async (id: string) => {
  return await call<{ qrcode: string }>({
    method: 'GET',
    path: `v1/book-parking/${id}`,
  });
};

export const getParkingById = async (id: string) => {
  return await call<User>({
    method: 'GET',
    path: `v1/book-parking/parking/${id}`,
  });
};

export const queryBookings = async (query: any) => {
  return await call<PaginatedResponse<IBookParking>>({
    method: 'GET',
    path: `v1/book-parking`,
    query: { ...query },
  });
};

export const getBookParkingStatusCounts = async () => {
  return await call<{
    ONGOING: number;
    COMPLETED: number;
    total: number;
  }>({
    method: 'GET',
    path: `v1/book-parking/dashboard/status-counts`,
  });
};
