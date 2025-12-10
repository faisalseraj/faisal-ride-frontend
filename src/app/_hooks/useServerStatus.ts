"use client";

import { useCallback, useEffect, useState } from 'react';

import { checkServerHealth } from '@/app/_utils/serviceWorkerUtils';

interface ServerStatus {
  isOnline: boolean;
  isChecking: boolean;
  lastChecked: Date | null;
  consecutiveFailures: number;
  showServerDownModal: boolean;
}

const MAX_CONSECUTIVE_FAILURES = 3; // Show modal after 3 failures

export const useServerStatus = () => {
  const [serverStatus, setServerStatus] = useState<ServerStatus>({
    isOnline: true,
    isChecking: false,
    lastChecked: null,
    consecutiveFailures: 0,
    showServerDownModal: false,
  });

  const checkServer = useCallback(async (isRetry = false) => {
    if (serverStatus.isChecking) return;

    setServerStatus(prev => ({ ...prev, isChecking: true }));

    try {
      // Try to fetch the health endpoint directly
      const response = await fetch('/api/health', {
        method: 'GET',
        cache: 'no-cache',
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });

      if (response.ok) {
        const data = await response.json();
        // Only log on first success after failures or every 10th check
        if (serverStatus.consecutiveFailures > 0 || Math.random() < 0.1) {
          console.log('✅ Server health check passed');
        }
        
        setServerStatus(prev => ({
          ...prev,
          isOnline: true,
          isChecking: false,
          lastChecked: new Date(),
          consecutiveFailures: 0,
          showServerDownModal: false,
        }));
      } else {
        throw new Error(`Health check failed with status: ${response.status}`);
      }
    } catch (error) {
      // Only log failures, not every single attempt
      if (serverStatus.consecutiveFailures === 0) {
        console.warn('❌ Server health check failed:', error);
      }
      
      setServerStatus(prev => {
        const newFailures = prev.consecutiveFailures + 1;
        const shouldShowModal = newFailures >= MAX_CONSECUTIVE_FAILURES;
        
        // Don't reset the modal if it's already showing and this is not a retry
        const keepModalOpen = prev.showServerDownModal && !isRetry;
        
        return {
          ...prev,
          isOnline: false,
          isChecking: false,
          lastChecked: new Date(),
          consecutiveFailures: newFailures,
          showServerDownModal: shouldShowModal || keepModalOpen,
        };
      });
    }
  }, [serverStatus.isChecking, serverStatus.consecutiveFailures]);

  const retryConnection = useCallback(() => {
    // Force a health check when user clicks retry
    checkServer(true);
  }, []);

  const dismissServerDownModal = useCallback(() => {
    setServerStatus(prev => ({
      ...prev,
      showServerDownModal: false,
    }));
  }, []);

  // Periodic health checks
  useEffect(() => {
    const interval = setInterval(() => {
      // Don't run health checks if modal is already showing
      if (!serverStatus.isChecking && !serverStatus.showServerDownModal) {
        checkServer();
      }
    }, 120000);

    return () => clearInterval(interval);
  }, [checkServer, serverStatus.isChecking, serverStatus.showServerDownModal]);


  // Listen for service worker messages about server status
  useEffect(() => {
    if (typeof window === 'undefined' || !navigator.serviceWorker) return;

    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'SERVER_DOWN') {
        console.log('🔄 Service worker detected server down');
        setServerStatus(prev => ({
          ...prev,
          isOnline: false,
          showServerDownModal: true,
          consecutiveFailures: MAX_CONSECUTIVE_FAILURES,
        }));
      } else if (event.data && event.data.type === 'CACHE_CLEARED' && event.data.reason === 'SERVER_DOWN') {
        console.log('🔄 Service worker cleared caches');
        setServerStatus(prev => ({
          ...prev,
          isOnline: false,
          showServerDownModal: true,
          consecutiveFailures: MAX_CONSECUTIVE_FAILURES,
        }));
      }
    };

    navigator.serviceWorker.addEventListener('message', handleMessage);
    return () => navigator.serviceWorker?.removeEventListener('message', handleMessage);
  }, []);

  return {
    ...serverStatus,
    retryConnection,
    dismissServerDownModal,
    checkServer,
  };
};
