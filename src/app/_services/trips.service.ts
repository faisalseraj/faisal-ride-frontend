import { call } from './index';

/**
 * Location interface for trip origin and destination
 */
export interface ILocation {
  address: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
  latitude: number;
  longitude: number;
}

/**
 * Passenger booking information
 */
export interface IPassenger {
  userId: string | any;
  status: 'pending' | 'confirmed' | 'rejected' | 'cancelled' | 'completed';
  seats: number;
  pricePerSeat: number;
  totalPrice: number;
  bookedAt: string;
  requestedAt?: string;
  respondedAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  rejectionReason?: string;
  pickupLocation?: ILocation;
  dropoffLocation?: ILocation;
  pickupNote?: string;
}

/**
 * Trip status enum
 */
export type TripStatus = 'scheduled' | 'active' | 'completed' | 'cancelled' | 'full';

/**
 * Trip interface
 */
export interface ITrip {
  id?: string;
  driverId: string | {
    id: string;
    firstName: string;
    lastName?: string;
    email?: string;
    image?: string;
    avgRating?: number;
    totalRides?: number;
    phoneNumber?: string;
  };
  origin: ILocation;
  destination: ILocation;
  waypoints?: ILocation[];
  departureDate: string;
  departureTime: string;
  estimatedDuration?: number;
  estimatedArrival?: string;
  totalSeats: number;
  availableSeats: number;
  pricePerSeat: number;
  currency: string;
  passengers: IPassenger[];
  smokingAllowed: boolean;
  petsAllowed: boolean;
  musicAllowed: boolean;
  chatPreference: 'quiet' | 'friendly' | 'any';
  genderPreference: 'male' | 'female' | 'any';
  status: TripStatus;
  isRecurring: boolean;
  recurringPattern?: {
    frequency: 'daily' | 'weekly' | 'monthly';
    daysOfWeek?: number[];
    endDate?: string;
  };
  vehicleId?: string;
  routeDistance?: number;
  routePolyline?: string;
  description?: string;
  luggageSpace?: boolean;
  maxLuggage?: number;
  cancelledAt?: string;
  cancellationReason?: string;
  cancelledBy?: string;
  completedAt?: string;
  actualDepartureTime?: string;
  actualArrivalTime?: string;
  driverRating?: number;
  passengerRatings?: {
    userId: string;
    rating: number;
    review?: string;
  }[];
  isVerified?: boolean;
  safetyScore?: number;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Create Trip DTO
 */
export interface CreateTripDTO {
  origin: ILocation;
  destination: ILocation;
  waypoints?: ILocation[];
  departureDate: string; // ISO date string
  departureTime: string; // HH:mm format
  estimatedDuration?: number;
  totalSeats: number;
  pricePerSeat: number;
  currency?: string;
  smokingAllowed?: boolean;
  petsAllowed?: boolean;
  musicAllowed?: boolean;
  chatPreference?: 'quiet' | 'friendly' | 'any';
  genderPreference?: 'male' | 'female' | 'any';
  isRecurring?: boolean;
  recurringPattern?: {
    frequency: 'daily' | 'weekly' | 'monthly';
    daysOfWeek?: number[];
    endDate?: string;
  };
  description?: string;
  luggageSpace?: boolean;
  maxLuggage?: number;
  routeDistance?: number;
  routePolyline?: string;
  vehicleId?: string; // Vehicle ID or JSON stringified vehicle info
}

/**
 * Update Trip DTO
 */
export interface UpdateTripDTO extends Partial<CreateTripDTO> {
  status?: TripStatus;
}

/**
 * Book Trip DTO
 */
export interface BookTripDTO {
  seats: number;
  pickupLocation?: ILocation;
  dropoffLocation?: ILocation;
  pickupNote?: string;
}

/**
 * Search Trips Query
 */
export interface SearchTripsQuery {
  originLatitude?: number;
  originLongitude?: number;
  originRadius?: number;
  destinationLatitude?: number;
  destinationLongitude?: number;
  destinationRadius?: number;
  departureDate?: string;
  departureDateFrom?: string;
  departureDateTo?: string;
  maxPrice?: number;
  minSeats?: number;
  smokingAllowed?: boolean;
  petsAllowed?: boolean;
  genderPreference?: 'male' | 'female' | 'any';
  status?: TripStatus[];
  driverId?: string;
  page?: number;
  limit?: number;
  sortBy?: 'departureDate' | 'pricePerSeat' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

/**
 * Create a new trip
 */
export const createTrip = async (tripData: CreateTripDTO): Promise<ITrip> => {
  return await call<ITrip>({
    method: 'POST',
    path: 'v1/trips',
    data: tripData as unknown as Record<string, unknown>,
  }) as ITrip;
};

/**
 * Get trip by ID
 */
export const getTripById = async (tripId: string): Promise<ITrip> => {
  return await call<ITrip>({
    method: 'GET',
    path: `v1/trips/${tripId}`,
  }) as ITrip;
};

/**
 * Update trip
 */
export const updateTrip = async (tripId: string, updateData: UpdateTripDTO): Promise<ITrip> => {
  return await call<ITrip>({
    method: 'PATCH',
    path: `v1/trips/${tripId}`,
    data: updateData as unknown as Record<string, unknown>,
  }) as ITrip;
};

/**
 * Delete trip (cancel)
 */
export const deleteTrip = async (tripId: string): Promise<void> => {
  await call({
    method: 'DELETE',
    path: `v1/trips/${tripId}`,
  });
};

/**
 * Search trips
 * Returns all scheduled and active trips visible to all users (public endpoint)
 */
export const searchTrips = async (query: SearchTripsQuery = {}, publicAccess: boolean = false): Promise<ITrip[]> => {
  const queryParams: Record<string, string> = {};
  
  if (query.originLatitude !== undefined) queryParams.originLatitude = query.originLatitude.toString();
  if (query.originLongitude !== undefined) queryParams.originLongitude = query.originLongitude.toString();
  if (query.originRadius !== undefined) queryParams.originRadius = query.originRadius.toString();
  if (query.destinationLatitude !== undefined) queryParams.destinationLatitude = query.destinationLatitude.toString();
  if (query.destinationLongitude !== undefined) queryParams.destinationLongitude = query.destinationLongitude.toString();
  if (query.destinationRadius !== undefined) queryParams.destinationRadius = query.destinationRadius.toString();
  if (query.departureDate) queryParams.departureDate = query.departureDate;
  if (query.departureDateFrom) queryParams.departureDateFrom = query.departureDateFrom;
  if (query.departureDateTo) queryParams.departureDateTo = query.departureDateTo;
  if (query.maxPrice !== undefined) queryParams.maxPrice = query.maxPrice.toString();
  if (query.minSeats !== undefined) queryParams.minSeats = query.minSeats.toString();
  if (query.smokingAllowed !== undefined) queryParams.smokingAllowed = query.smokingAllowed.toString();
  if (query.petsAllowed !== undefined) queryParams.petsAllowed = query.petsAllowed.toString();
  if (query.genderPreference) queryParams.genderPreference = query.genderPreference;
  if (query.status && query.status.length > 0) {
    query.status.forEach((s, index) => {
      queryParams[`status[${index}]`] = s;
    });
  }
  if (query.driverId) queryParams.driverId = query.driverId;
  if (query.page !== undefined) queryParams.page = query.page.toString();
  if (query.limit !== undefined) queryParams.limit = query.limit.toString();
  if (query.sortBy) queryParams.sortBy = query.sortBy;
  if (query.sortOrder) queryParams.sortOrder = query.sortOrder;

  return await call<ITrip[]>({
    method: 'GET',
    path: 'v1/trips',
    query: queryParams,
    public: publicAccess, // Allow public access for landing page
  }) as ITrip[];
};

/**
 * Get trips created by current user (driver)
 */
export const getMyTrips = async (): Promise<ITrip[]> => {
  return await call<ITrip[]>({
    method: 'GET',
    path: 'v1/trips/my-trips',
  }) as ITrip[];
};

/**
 * Get trips where current user is a passenger
 */
export const getMyBookings = async (): Promise<ITrip[]> => {
  return await call<ITrip[]>({
    method: 'GET',
    path: 'v1/trips/my-bookings',
  }) as ITrip[];
};

/**
 * Book seats on a trip
 */
export const bookTrip = async (tripId: string, bookingData: BookTripDTO): Promise<ITrip> => {
  return await call<ITrip>({
    method: 'POST',
    path: `v1/trips/${tripId}/book`,
    data: bookingData as unknown as Record<string, unknown>,
  }) as ITrip;
};

/**
 * Cancel booking
 */
export const cancelBooking = async (tripId: string, reason?: string): Promise<ITrip> => {
  return await call<ITrip>({
    method: 'POST',
    path: `v1/trips/${tripId}/cancel-booking`,
    data: { reason } as Record<string, unknown>,
  }) as ITrip;
};

/**
 * Accept booking request
 */
export const acceptBooking = async (tripId: string, passengerId: string): Promise<ITrip> => {
  return await call<ITrip>({
    method: 'POST',
    path: `v1/trips/${tripId}/bookings/${passengerId}/accept`,
  }) as ITrip;
};

/**
 * Reject booking request
 */
export const rejectBooking = async (tripId: string, passengerId: string, reason?: string): Promise<ITrip> => {
  return await call<ITrip>({
    method: 'POST',
    path: `v1/trips/${tripId}/bookings/${passengerId}/reject`,
    data: { reason } as Record<string, unknown>,
  }) as ITrip;
};

/**
 * Complete trip
 */
export const completeTrip = async (tripId: string): Promise<ITrip> => {
  return await call<ITrip>({
    method: 'POST',
    path: `v1/trips/${tripId}/complete`,
  }) as ITrip;
};
