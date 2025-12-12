import { ROUTES_BY_ROLE } from '../_routes/routes';
import { useMemo } from 'react';
import { useSelf } from './useSelf';
// import { useSubscriptionStatus } from './useSubscriptionStatus'; // Commented out - subscription not needed for now

export const useSubscriptionAwareRoutes = () => {
  const { self } = useSelf();
  // const { hasActiveSubscription } = useSubscriptionStatus(); // Commented out - subscription not needed for now

  const routes = useMemo(() => {
    if (!self) return {};

    return ROUTES_BY_ROLE({
      ...self,
      // hasActiveSubscription, // Commented out - subscription not needed for now
    });
  }, [self /* , hasActiveSubscription */]);

  return routes;
};
