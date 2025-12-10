import { call } from '.';

export interface ISubscription {
  id: string;
  _id: string;
  companyId: {
    id: string;
  };
  tierId: {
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
  paymentMethod?: string | null;
  createdAt: string;
  updatedAt?: string;
  // Stripe fields
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  currentPeriodStart?: string;
  currentPeriodEnd?: string;
  // Add tier property for backward compatibility
  // tier?: {
  //   name: string;
  //   description?: string;
  //   monthlyPrice: number;
  //   freeTowRequests: number;
  //   additionalTowCost: number;
  //   features?: string[];
  // };
}

export interface ISubscriptionWithDetails extends ISubscription {
  tierId: {
    id: string;
    name: string;
    description?: string;
    price: number;
    billingInterval: 'day' | 'week' | 'month' | 'year';
    freeTowRequests: number;
    additionalTowCost: number;
    features?: string[];
  };
  company: {
    id: string;
    companyName: string;
  };
}

export const createSubscription = async (data: {
  companyId: string;
  tierId: string;
  startDate?: string;
  endDate?: string;
  autoRenew?: boolean;
  paymentMethod?: string;
  termsAccepted?: boolean;
}) => {
  return await call<ISubscription>({
    method: 'POST',
    path: `v1/subscriptions`,
    data,
  });
};

export const getCompanySubscription = async (companyId: string): Promise<ISubscriptionWithDetails | null> => {
  try {
    const response = await call<ISubscriptionWithDetails | null>({
      method: 'GET',
      path: `v1/subscriptions/company/${companyId}`,
    });
    
    // Backend now returns subscription directly (can be null)
    // Handle both direct subscription object and null
    if (response === null || response === undefined) {
      return null;
    }
    
    // If response is a subscription object, return it
    if (typeof response === 'object' && ('id' in response || '_id' in response)) {
      return response as ISubscriptionWithDetails;
    }
    
    return null;
  } catch (error) {
    // If 404 or no subscription found, return null instead of throwing
    if ((error as any)?.response?.status === 404 || (error as any)?.message?.includes('not found')) {
      return null;
    }
    throw error;
  }
};

export const getCompanySubscriptionHistory = async (companyId: string) => {
  return await call<ISubscriptionWithDetails[]>({
    method: 'GET',
    path: `v1/subscriptions/company/${companyId}/history`,
  });
};

export const getSubscriptionById = async (id: string) => {
  return await call<ISubscriptionWithDetails>({
    method: 'GET',
    path: `v1/subscriptions/${id}`,
  });
};

export const updateSubscription = async (id: string, data: Partial<ISubscription>) => {
  return await call<ISubscription>({
    method: 'PATCH',
    path: `v1/subscriptions/${id}`,
    data,
  });
};

export const cancelSubscription = async (id: string) => {
  return await call<ISubscription>({
    method: 'PATCH',
    path: `v1/subscriptions/${id}/cancel`,
  });
};

export const renewSubscription = async (id: string) => {
  return await call<ISubscription>({
    method: 'PATCH',
    path: `v1/subscriptions/${id}/renew`,
  });
};

export const reactivateSubscription = async (id: string) => {
  return await call<ISubscription>({
    method: 'PATCH',
    path: `v1/subscriptions/${id}/reactivate`,
  });
};

export const changeSubscriptionTier = async (id: string, tierId: string) => {
  return call<ISubscription>({
    method: 'PATCH',
    path: `v1/subscriptions/${id}/change-tier`,
    data: { tierId },
  });
};

// Payment Method Services
export interface PaymentMethod {
  id: string;
  type: string;
  card: {
    brand: string;
    last4: string;
    expMonth: number;
    expYear: number;
  };
  isDefault: boolean;
}

export interface SetupIntent {
  clientSecret: string;
  id: string;
}

export const getPaymentMethods = async () => {
  return await call<{ paymentMethods: PaymentMethod[] }>({
    method: 'GET',
    path: 'v1/payment-methods',
  });
};

export const createSetupIntent = async () => {
  return await call<SetupIntent>({
    method: 'POST',
    path: 'v1/payment-methods/setup-intent',
  });
};

export const setDefaultPaymentMethod = async (paymentMethodId: string) => {
  return await call<{ success: boolean }>({
    method: 'PATCH',
    path: `v1/payment-methods/${paymentMethodId}/set-default`,
  });
};

export const deletePaymentMethod = async (paymentMethodId: string) => {
  return await call<{ success: boolean }>({
    method: 'DELETE',
    path: `v1/payment-methods/${paymentMethodId}`,
  });
};
