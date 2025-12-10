import { queryTowRequests } from '@/app/_services/tow-requests.service';
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSelf } from './useSelf';
import { useSubscriptionStatus } from './useSubscriptionStatus';

export interface RemainingTowRequests {
  remaining: number;
  used: number;
  limit: number;
  isLoading: boolean;
  isLimitReached: boolean;
  isNearLimit: boolean; // Within 20% of limit
}

/**
 * Centralized hook to calculate remaining tow requests in the current billing period
 * Uses the same logic across all components for consistency
 */
export const useRemainingTowRequests = (): RemainingTowRequests | null => {
  const { self } = useSelf();
  const { subscription: subscriptionDetails, needsSubscriptionCheck } = useSubscriptionStatus();

  // Fetch all tow requests
  const { data: towRequestsData, isLoading: towRequestsLoading } = useQuery({
    queryKey: ['tow-requests-for-limit-check'],
    queryFn: () => queryTowRequests({ limit: 10000, page: 1 }),
    enabled: !!needsSubscriptionCheck && !!subscriptionDetails,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  const result = useMemo(() => {
    // Only calculate for users who need subscription check
    if (!needsSubscriptionCheck || !subscriptionDetails || subscriptionDetails.status !== 'active') {
      return null;
    }

    const tier = subscriptionDetails.tierId as any;
    const freeTowRequestsLimit = tier?.freeTowRequests || 0;

    if (freeTowRequestsLimit === 0) {
      return null;
    }

    // Get billing period
    const periodStart = subscriptionDetails.currentPeriodStart 
      ? new Date(subscriptionDetails.currentPeriodStart)
      : subscriptionDetails.startDate 
      ? new Date(subscriptionDetails.startDate)
      : new Date();
    
    const periodEnd = subscriptionDetails.currentPeriodEnd
      ? new Date(subscriptionDetails.currentPeriodEnd)
      : subscriptionDetails.endDate
      ? new Date(subscriptionDetails.endDate)
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    // Count tow requests in billing period for this company
    const towRequestsInPeriod = (towRequestsData?.results || []).filter((req: any) => {
      const createdAt = new Date(req.createdAt);
      const isInPeriod = createdAt >= periodStart && createdAt <= periodEnd;
      
      // Filter by company ID - matching backend logic
      // For tow-company-owner: filter by their ID as towCompanyId
      // For tow-company-manager/employee: filter by their towCompanyId
      // For parking-spaces-provider: filter by their towCompanyId (PSPs share subscription with their tow company)
      const matchesCompany = self?.userType === 'tow-company-owner'
        ? (req.towCompanyId === self?.id || req.towCompanyId === self?._id)
        : self?.userType?.includes('tow-company')
        ? (req.towCompanyId === self?.towCompanyId)
        : self?.userType?.includes('parking-spaces-provider')
        ? (req.towCompanyId === self?.towCompanyId) // PSPs use towCompanyId (they're associated with a tow company)
        : true;
      
      return isInPeriod && matchesCompany;
    });

    const usedCount = towRequestsInPeriod.length;
    const remaining = Math.max(0, freeTowRequestsLimit - usedCount);
    const isLimitReached = remaining === 0;
    const isNearLimit = remaining > 0 && remaining <= Math.ceil(freeTowRequestsLimit * 0.2); // Within 20% of limit

    return {
      remaining,
      used: usedCount,
      limit: freeTowRequestsLimit,
      isLoading: towRequestsLoading,
      isLimitReached,
      isNearLimit,
    };
  }, [subscriptionDetails, towRequestsData, self, needsSubscriptionCheck, towRequestsLoading]);

  return result;
};

