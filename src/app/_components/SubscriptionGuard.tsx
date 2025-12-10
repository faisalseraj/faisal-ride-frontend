'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSelf } from '@/app/_hooks/useSelf';
import { useSubscriptionStatus } from '@/app/_hooks/useSubscriptionStatus';

interface SubscriptionGuardProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const SubscriptionGuard = ({ children, fallback }: SubscriptionGuardProps) => {
  const { self } = useSelf();
  const { hasActiveSubscription, isLoading, needsAttention, isPastDue } = useSubscriptionStatus();
  const router = useRouter();

  // Check if user needs subscription
  const needsSubscription = self && (
    self.userType === 'tow-company-owner' ||
    self.userType === 'tow-company-manager' ||
    self.userType === 'tow-company-employee'
  );

  useEffect(() => {
    // Only redirect if we're sure about the subscription status
    // Redirect for expired, canceled, incomplete, unpaid, or paused subscriptions
    if (!isLoading && needsSubscription && needsAttention && !isPastDue) {
      router.push('/checkout/subscription/required');
    }
  }, [isLoading, needsSubscription, needsAttention, isPastDue, router]);

  // All conditional returns moved to the end after all hooks
  // Show loading while checking subscription
  if (isLoading && needsSubscription) {
    return fallback || (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  // If user needs subscription but has issues (except past_due which allows limited access), don't render children
  if (needsSubscription && needsAttention && !isPastDue) {
    return null;
  }

  // Render children for users who don't need subscription, have active subscription, or have past_due (with warning)
  return <>{children}</>;
};
