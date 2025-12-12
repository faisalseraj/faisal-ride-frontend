import { getCompanySubscription } from '@/app/_services/subscriptions.service';
import { useQuery } from '@tanstack/react-query';
import { useSelf } from './useSelf';

export interface SubscriptionStatus {
  hasActiveSubscription: boolean;
  subscription: any | null;
  isLoading: boolean;
  error: any;
  subscriptionStatus:
    | 'active'
    | 'expired'
    | 'canceled'
    | 'past_due'
    | 'incomplete'
    | 'incomplete_expired'
    | 'paused'
    | 'trialing'
    | 'unpaid'
    | null;
  needsAttention: boolean;
  isCurrentSubscriptionActive: boolean;
  isPastDue: boolean;
  isExpired: boolean;
  isCanceled: boolean;
  isTrialing: boolean;
  needsSubscriptionCheck?: boolean;
}

export const useSubscriptionStatus = (): SubscriptionStatus => {
  const { self } = useSelf();

  // Determine if user needs subscription check
  const needsSubscriptionCheck =
    (self &&
      (self.userType === 'tow-company-owner' ||
        self.userType === 'tow-company-manager' ||
        self.userType === 'tow-company-employee')) ||
    self?.userType?.includes('parking-spaces-provider');

  // Get company ID based on user type
  const companyId =
    self?.userType === 'tow-company-owner'
      ? self?.id || self?._id
      : self?.userType === 'tow-company-manager' ||
        self?.userType === 'tow-company-employee' ||
        self?.userType?.includes('parking-spaces-provider')
      ? self?.towCompanyId
      : undefined;

  const {
    data: subscription,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['subscription-status', companyId],
    queryFn: () => getCompanySubscription(companyId!),
    enabled: Boolean(needsSubscriptionCheck && !!companyId),
    retry: false,
  });

  const subscriptionStatus =
    (subscription?.status as
      | 'active'
      | 'expired'
      | 'canceled'
      | 'past_due'
      | 'incomplete'
      | 'incomplete_expired'
      | 'paused'
      | 'trialing'
      | 'unpaid'
      | null) || null;

  // Determine subscription states
  const hasActiveSubscription = subscription?.id ? true : false;
  const isCurrentSubscriptionActive = subscriptionStatus === 'active' || subscriptionStatus === 'trialing';
  const isPastDue = subscriptionStatus === 'past_due';
  const isExpired = subscriptionStatus === 'expired' || subscriptionStatus === 'incomplete_expired';
  const isCanceled = subscriptionStatus === 'canceled';
  const isTrialing = subscriptionStatus === 'trialing';
  const needsAttention =
    isPastDue ||
    isExpired ||
    subscriptionStatus === 'incomplete' ||
    subscriptionStatus === 'unpaid' ||
    subscriptionStatus === 'paused';

  return {
    hasActiveSubscription,
    subscription,
    isLoading: needsSubscriptionCheck ? isLoading : false,
    error: needsSubscriptionCheck ? error : null,
    subscriptionStatus,
    needsAttention,
    isCurrentSubscriptionActive,
    isPastDue,
    isExpired,
    isCanceled,
    isTrialing,
    needsSubscriptionCheck
  };
};
