import { call } from '.';

export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  userType: string;
  phoneNumber?: string;
  isSuspended?: boolean;
  isArchived?: boolean;
  isEmailVerified?: boolean;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserListResponse {
  results: User[];
  totalResults: number;
  page: number;
  totalPages: number;
  limit: number;
}

// Get all users (admin only)
export const getAllUsers = async (page = 1, limit = 100, search?: string): Promise<UserListResponse | null> => {
  const response = await call<UserListResponse & { success: boolean; message: string }>({
    method: 'GET',
    path: 'v1/users',
    query: {
      page: page.toString(),
      limit: limit.toString(),
      ...(search ? { search } : {}),
      userType: 'ALL', // Get all user types
    },
  });
  return response || null;
};

// Get users by type
export const getUsersByType = async (userType: string, page = 1, limit = 100): Promise<UserListResponse | null> => {
  const response = await call<UserListResponse & { success: boolean; message: string }>({
    method: 'GET',
    path: 'v1/users',
    query: {
      page: page.toString(),
      limit: limit.toString(),
      userType,
    },
  });
  return response || null;
};

// Get user by ID
export const getUserById = async (userId: string): Promise<User | null> => {
  const response = await call<User & { success: boolean; message: string }>({
    method: 'GET',
    path: `v1/users/${userId}`,
  });
  return response || null;
};
