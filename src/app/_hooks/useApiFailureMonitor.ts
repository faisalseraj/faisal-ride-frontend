"use client";

import { useCallback, useEffect, useState } from 'react';

interface ApiFailureState {
  hasApiFailures: boolean;
  failureCount: number;
  lastFailureTime: Date | null;
  failureReasons: string[];
  showMaintenanceModal: boolean;
}

const MAX_FAILURES_BEFORE_MODAL = 3;
const FAILURE_RESET_TIME = 300000; // 5 minutes

export const useApiFailureMonitor = () => {
  const [apiState, setApiState] = useState<ApiFailureState>({
    hasApiFailures: false,
    failureCount: 0,
    lastFailureTime: null,
    failureReasons: [],
    showMaintenanceModal: false,
  });

  const recordApiFailure = useCallback((reason: string, statusCode?: number) => {
    const errorMessage = statusCode ? `${reason} (${statusCode})` : reason;
    
    // Only count genuine server connectivity issues
    const isServerMaintenanceIssue = 
      reason.includes('Server connectivity issue') ||
      reason.includes('Network connectivity error') ||
      reason.includes('Failed to fetch') ||
      reason.includes('NetworkError') ||
      statusCode === 0 ||
      statusCode === 502 || // Bad Gateway
      statusCode === 503 || // Service Unavailable
      statusCode === 504 || // Gateway Timeout
      statusCode === 521 || // Web server is down
      statusCode === 522 || // Connection timed out
      statusCode === 523 || // Origin is unreachable
      statusCode === 524;   // A timeout occurred
    
    if (!isServerMaintenanceIssue) {
      // Don't record application-level errors (403, 404, 500, etc.)
      return;
    }
    
    setApiState(prev => {
      const newFailureCount = prev.failureCount + 1;
      const newFailureReasons = [...prev.failureReasons.slice(-4), errorMessage]; // Keep last 5 reasons
      const shouldShowModal = newFailureCount >= MAX_FAILURES_BEFORE_MODAL;
      
      return {
        hasApiFailures: true,
        failureCount: newFailureCount,
        lastFailureTime: new Date(),
        failureReasons: newFailureReasons,
        showMaintenanceModal: shouldShowModal || prev.showMaintenanceModal,
      };
    });
  }, []);

  const recordApiSuccess = useCallback(() => {
    setApiState(prev => ({
      ...prev,
      hasApiFailures: false,
      failureCount: 0,
      lastFailureTime: null,
      failureReasons: [],
      showMaintenanceModal: false,
    }));
  }, []);

  const dismissMaintenanceModal = useCallback(() => {
    setApiState(prev => ({
      ...prev,
      showMaintenanceModal: false,
    }));
  }, []);

  // Reset failure count after a period of no failures
  useEffect(() => {
    if (!apiState.hasApiFailures) return;

    const resetTimer = setTimeout(() => {
      setApiState(prev => ({
        ...prev,
        failureCount: 0,
        failureReasons: [],
      }));
    }, FAILURE_RESET_TIME);

    return () => clearTimeout(resetTimer);
  }, [apiState.hasApiFailures, apiState.lastFailureTime]);

  return {
    ...apiState,
    recordApiFailure,
    recordApiSuccess,
    dismissMaintenanceModal,
  };
};
