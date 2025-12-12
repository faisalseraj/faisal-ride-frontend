"use client";

import { ReactNode, createContext, useContext } from 'react';

import { setApiFailureMonitor } from '../_utils/apiInterceptor';
import { useApiFailureMonitor } from '../_hooks/useApiFailureMonitor';
import { useEffect } from 'react';

interface ApiFailureContextType {
  hasApiFailures: boolean;
  failureCount: number;
  lastFailureTime: Date | null;
  failureReasons: string[];
  showMaintenanceModal: boolean;
  recordApiFailure: (reason: string, statusCode?: number) => void;
  recordApiSuccess: () => void;
  dismissMaintenanceModal: () => void;
}

const ApiFailureContext = createContext<ApiFailureContextType | undefined>(undefined);

export const useApiFailureContext = () => {
  const context = useContext(ApiFailureContext);
  if (!context) {
    throw new Error('useApiFailureContext must be used within an ApiFailureProvider');
  }
  return context;
};

interface ApiFailureProviderProps {
  children: ReactNode;
}

export const ApiFailureProvider = ({ children }: ApiFailureProviderProps) => {
  const apiFailureMonitor = useApiFailureMonitor();

  // Set the global API failure monitor
  useEffect(() => {
    setApiFailureMonitor(apiFailureMonitor);
  }, [apiFailureMonitor]);

  return (
    <ApiFailureContext.Provider value={apiFailureMonitor}>
      {children}
    </ApiFailureContext.Provider>
  );
};
