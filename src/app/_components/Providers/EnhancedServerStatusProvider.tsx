"use client";

import { useEffect, useState } from 'react';

import { ApiMaintenanceModal } from '../ApiMaintenanceModal';
import { ServerDownModal } from '../ServerDownModal';
import { ServerStatusIndicator } from '../ServerStatusIndicator';
import { useApiFailureContext } from '../../_context/ApiFailureContext';
import { useServerStatus } from '@/app/_hooks/useServerStatus';

export function EnhancedServerStatusProvider({ children }: { children: React.ReactNode }) {
  const {
    showServerDownModal,
    isChecking,
    retryConnection,
    dismissServerDownModal,
  } = useServerStatus();

  const {
    showMaintenanceModal,
    recordApiSuccess,
    dismissMaintenanceModal,
  } = useApiFailureContext();

  const [isRetryingApi, setIsRetryingApi] = useState(false);

  // Retry API connection
  const retryApiConnection = async () => {
    setIsRetryingApi(true);
    
    try {
      // Test a simple API call to check if backend is working
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/checkServer`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        recordApiSuccess();
      } else {
        throw new Error(`API test failed with status: ${response.status}`);
      }
    } catch (error) {
      console.log('API retry failed:', error);
    } finally {
      setIsRetryingApi(false);
    }
  };

  // Auto-retry API when modal is open
  useEffect(() => {
    if (!showMaintenanceModal) return;

    const interval = setInterval(() => {
      if (!isRetryingApi) {
        retryApiConnection();
      }
    }, 15000); // Check every 15 seconds when API maintenance modal is open

    return () => clearInterval(interval);
  }, [showMaintenanceModal, isRetryingApi]);

  return (
    <>
      {children}
      <ServerStatusIndicator />
      
      {/* Frontend Server Down Modal */}
      <ServerDownModal
        isOpen={showServerDownModal}
        onRetry={retryConnection}
        onDismiss={dismissServerDownModal}
        isRetrying={isChecking}
      />
      
      {/* Backend API Maintenance Modal */}
      <ApiMaintenanceModal
        isOpen={showMaintenanceModal}
        onRetry={retryApiConnection}
        onDismiss={dismissMaintenanceModal}
        isRetrying={isRetryingApi}
      />
    </>
  );
}
