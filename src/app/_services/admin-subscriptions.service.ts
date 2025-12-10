import { call } from '.';

export interface IAdminSubscription {
  _id: string;
  companyId: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    userType: string;
    company?: {
      companyName: string;
      businessPhoneNumber?: string;
      businessEmail?: string;
    };
    towCompany?: {
      companyName: string;
    };
  };
  tierId: {
    _id: string;
    name: string;
    description?: string;
    price: number;
    billingInterval: 'day' | 'week' | 'month' | 'year';
    freeTowRequests: number;
    additionalTowCost: number;
    features?: string[];
  };
  startDate: string;
  endDate: string;
  status: 'active' | 'expired' | 'canceled' | 'past_due' | 'incomplete';
  autoRenew: boolean;
  paymentMethod?: string;
  // Stripe fields
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  currentPeriodStart?: string;
  currentPeriodEnd?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IRevenueStats {
  daily: {
    total: number;
    count: number;
  };
  monthly: {
    total: number;
    count: number;
  };
  yearly: {
    total: number;
    count: number;
  };
  total: {
    total: number;
    count: number;
  };
  byInterval: Array<{
    _id: string;
    total: number;
    count: number;
  }>;
}

export interface ISubscriptionStats {
  totalSubscriptions: number;
  activeSubscriptions: number;
  expiredSubscriptions: number;
  canceledSubscriptions: number;
  expiringSoon: number;
  revenue: IRevenueStats;
}

export interface ISubscriptionAnalytics {
  totalCreated: number;
  byTier: Record<string, number>;
  byUserType: Record<string, number>;
  byStatus: Record<string, number>;
  totalRevenue: number;
}

export interface IQueryParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  status?: 'active' | 'expired' | 'canceled';
  tierId?: string;
  companyId?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
  days?: number;
}

// Get all subscriptions with filtering and pagination
export const getAllSubscriptions = async (params?: IQueryParams) => {
  return await call<{
    results: IAdminSubscription[];
    page: number;
    limit: number;
    totalPages: number;
    totalResults: number;
  }>({
    method: 'GET',
    path: `v1/admin-subscriptions`,
    query: params as Record<string, string>,
  });
};

// Get subscription statistics
export const getSubscriptionStats = async () => {
  return await call<ISubscriptionStats>({
    method: 'GET',
    path: `v1/admin-subscriptions/stats`,
  });
};

// Get subscriptions by company
export const getCompanySubscriptions = async (companyId: string) => {
  return await call<IAdminSubscription[]>({
    method: 'GET',
    path: `v1/admin-subscriptions/company/${companyId}`,
  });
};

// Get subscriptions by tier
export const getTierSubscriptions = async (tierId: string) => {
  return await call<IAdminSubscription[]>({
    method: 'GET',
    path: `v1/admin-subscriptions/tier/${tierId}`,
  });
};

// Get subscription details
export const getSubscriptionDetails = async (subscriptionId: string) => {
  return await call<IAdminSubscription>({
    method: 'GET',
    path: `v1/admin-subscriptions/${subscriptionId}`,
  });
};

// Create subscription
export const createSubscription = async (data: {
  companyId: string;
  tierId: string;
  startDate?: string;
  endDate?: string;
  status?: 'active' | 'expired' | 'canceled';
  autoRenew?: boolean;
  paymentMethod?: string;
}) => {
  return await call<IAdminSubscription>({
    method: 'POST',
    path: `v1/admin-subscriptions`,
    data,
  });
};

// Update subscription
export const updateSubscription = async (subscriptionId: string, data: Partial<IAdminSubscription>) => {
  return await call<IAdminSubscription>({
    method: 'PATCH',
    path: `v1/admin-subscriptions/${subscriptionId}`,
    data,
  });
};

// Cancel subscription
export const cancelSubscription = async (subscriptionId: string) => {
  return await call<IAdminSubscription>({
    method: 'PATCH',
    path: `v1/admin-subscriptions/${subscriptionId}/cancel`,
  });
};

// Reactivate subscription
export const reactivateSubscription = async (subscriptionId: string) => {
  return await call<IAdminSubscription>({
    method: 'PATCH',
    path: `v1/admin-subscriptions/${subscriptionId}/reactivate`,
  });
};

// Extend subscription
export const extendSubscription = async (subscriptionId: string, days: number) => {
  return await call<IAdminSubscription>({
    method: 'PATCH',
    path: `v1/admin-subscriptions/${subscriptionId}/extend`,
    data: { days },
  });
};

// Change subscription tier
export const changeSubscriptionTier = async (subscriptionId: string, tierId: string) => {
  return await call<IAdminSubscription>({
    method: 'PATCH',
    path: `v1/admin-subscriptions/${subscriptionId}/change-tier`,
    data: { tierId },
  });
};

// Get expiring subscriptions
export const getExpiringSubscriptions = async (days: number = 7) => {
  return await call<IAdminSubscription[]>({
    method: 'GET',
    path: `v1/admin-subscriptions/expiring`,
    query: { days: days.toString() },
  });
};

// Get subscription analytics
export const getSubscriptionAnalytics = async (startDate: string, endDate: string) => {
  return await call<ISubscriptionAnalytics>({
    method: 'GET',
    path: `v1/admin-subscriptions/analytics`,
    query: { startDate, endDate },
  });
};

// Bulk update subscription status
export const bulkUpdateSubscriptionStatus = async (subscriptionIds: string[], status: 'active' | 'expired' | 'canceled') => {
  return await call<{ message: string }>({
    method: 'PATCH',
    path: `v1/admin-subscriptions/bulk-update`,
    data: { subscriptionIds, status },
  });
};

// Delete subscription
export const deleteSubscription = async (subscriptionId: string) => {
  return await call<void>({
    method: 'DELETE',
    path: `v1/admin-subscriptions/${subscriptionId}`,
  });
};
