import { usePathname, useRouter } from 'next/navigation';

import { useEffect } from 'react';

/**
 * Hook to handle redirects when tow request status changes
 * Pass null to skip redirect logic (e.g., for tow-requesters and parking space providers)
 */
export const useTowRequestRedirect = (towRequest: any | null) => {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Skip redirect if towRequest is null (explicitly disabled)
    if (towRequest === null) {
      return;
    }

    // Check if we're on a specific tow request detail page
    const isOnTowRequestDetailPage =
      pathname?.includes('/tow-requests/') &&
      !pathname?.includes('/tow-requests/new') &&
      !pathname?.includes('/tow-requests?');

    // Check if tow request is completed or cancelled
    const isCompletedOrCancelled = towRequest?.status === 'COMPLETED' || towRequest?.status === 'CANCELLED';

    if (isOnTowRequestDetailPage && isCompletedOrCancelled && towRequest?.id) {
      // Redirect to the list page with the tow request ID as a query parameter
      const redirectUrl = `/tow-requests?towRequestId=${towRequest.id}`;

      router.push(redirectUrl);
    }
  }, [towRequest?.status, towRequest?.id, pathname, router, towRequest]);
};
