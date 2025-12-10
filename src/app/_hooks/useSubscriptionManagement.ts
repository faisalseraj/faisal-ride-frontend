import { createCheckoutSession, createCustomerPortalSession } from '@/app/_services/stripe.service';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createSubscription } from '@/app/_services/subscriptions.service';
import { toaster } from '@/components/ui/toaster';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface UseSubscriptionManagementProps {
  companyId?: string;
  onSuccess?: () => void;
  onError?: (error: any) => void;
}

export const useSubscriptionManagement = ({ companyId, onSuccess, onError }: UseSubscriptionManagementProps = {}) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);

  // Create Stripe checkout session mutation
  const createCheckoutSessionMutation = useMutation({
    mutationFn: ({ tierId, termsAccepted }: { tierId: string; termsAccepted: boolean }) => createCheckoutSession(tierId, termsAccepted),
    onSuccess: (data: any) => {
      try {
        if (data?.data?.checkoutUrl) {
          window.location.href = data?.data?.checkoutUrl;
        } else {
          throw new Error('No checkout URL received from server');
        }
      } catch (error: any) {
        console.error('Checkout redirect error:', error);
        toaster.create({
          title: 'Redirect Error',
          description: 'Failed to redirect to checkout. Please try again.',
          type: 'error',
          duration: 5000,
        });
      }
    },
    onError: (error: any) => {
      console.error('Checkout session creation error:', error);
      toaster.create({
        title: 'Checkout Error',
        description: error?.message || 'Failed to create checkout session',
        type: 'error',
        duration: 5000,
      });
      onError?.(error);
    },
  });

  // Create customer portal session mutation
  const createPortalSessionMutation = useMutation({
    mutationFn: () => createCustomerPortalSession(),
    onSuccess: (data) => {
      try {
        if (data?.data?.portalUrl) {
          window.location.href = data?.data?.portalUrl;
        } else {
          throw new Error('No portal URL received from server');
        }
      } catch (error: any) {
        console.error('Portal redirect error:', error);
        toaster.create({
          title: 'Redirect Error',
          description: 'Failed to redirect to customer portal. Please try again.',
          type: 'error',
          duration: 5000,
        });
      }
    },
    onError: (error: any) => {
      console.error('Portal session creation error:', error);
      toaster.create({
        title: 'Portal Error',
        description: error?.message || 'Failed to open customer portal',
        type: 'error',
        duration: 5000,
      });
      onError?.(error);
    },
  });

  // Create subscription mutation (fallback for non-Stripe subscriptions)
  const createSubscriptionMutation = useMutation({
    mutationFn: ({ tierId, termsAccepted }: { tierId: string; termsAccepted: boolean }) => {
      if (!companyId) {
        throw new Error('Company ID is required for subscription creation');
      }
      return createSubscription({ companyId, tierId, termsAccepted });
    },
    onSuccess: () => {
      try {
        toaster.create({
          title: 'Success',
          description: 'Subscription created successfully! Welcome to the platform.',
          type: 'success',
          duration: 5000,
        });

        // Invalidate all subscription-related queries
        queryClient.invalidateQueries({ queryKey: ['subscription-status'] });
        queryClient.invalidateQueries({ queryKey: ['company-subscription'] });
        queryClient.invalidateQueries({ queryKey: ['company-subscription-enhanced', companyId] });
        queryClient.invalidateQueries({ queryKey: ['self'] });

        onSuccess?.();
      } catch (error: any) {
        console.error('Subscription success handler error:', error);
        // Still call onSuccess even if toast fails
        onSuccess?.();
      }
    },
    onError: (error: any) => {
      console.error('Subscription creation error:', error);
      toaster.create({
        title: 'Subscription Error',
        description: error?.message || 'Failed to create subscription',
        type: 'error',
        duration: 5000,
      });
      onError?.(error);
    },
  });

  // Centralized subscribe handler
  const handleSubscribe = async (tierId: string, useStripe: boolean = true, termsAccepted: boolean = false  ) => {
    if (!tierId) {
      toaster.create({
        title: 'Error',
        description: 'Please select a subscription plan',
        type: 'error',
        duration: 3000,
      });
      return;
    }

    if (!companyId && !useStripe) {
      toaster.create({
        title: 'Error',
        description: 'Company information not found. Please contact support.',
        type: 'error',
        duration: 5000,
      });
      return;
    }

    setIsLoading(true);

    try {
      if (useStripe) {
        // Use Stripe checkout for new subscriptions
        await createCheckoutSessionMutation.mutateAsync({ tierId, termsAccepted } );
      } else {
        // Use direct subscription creation (fallback)
        await createSubscriptionMutation.mutateAsync({ tierId, termsAccepted });
      }
    } catch (error: any) {
      console.error('Subscription error:', error);

      // Show user-friendly error message
      toaster.create({
        title: 'Subscription Error',
        description: error?.message || 'An unexpected error occurred. Please try again.',
        type: 'error',
        duration: 5000,
      });

      // Call custom error handler if provided
      onError?.(error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle manage subscription (Stripe customer portal)
  const handleManageSubscription = async () => {
    setIsLoading(true);
    try {
      return await createPortalSessionMutation.mutateAsync();
    } catch (error: any) {

      console.error('Manage subscription error:', error);

      // Show user-friendly error message
      toaster.create({
        title: 'Portal Error',
        description: error?.message || 'Failed to open customer portal. Please try again.',
        type: 'error',
        duration: 5000,
      });

      // Call custom error handler if provided
      onError?.(error);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    // State
    isLoading:
      isLoading ||
      createCheckoutSessionMutation.isPending ||
      createSubscriptionMutation.isPending ||
      createPortalSessionMutation.isPending,

    // Actions
    handleSubscribe,
    handleManageSubscription,

    // Individual mutation states for specific use cases
    createCheckoutSessionMutation,
    createSubscriptionMutation,
    createPortalSessionMutation,
  };
};
