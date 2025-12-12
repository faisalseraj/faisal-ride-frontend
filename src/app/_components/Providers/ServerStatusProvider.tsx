"use client";

import { ServerDownModal } from '../ServerDownModal';
import { ServerStatusIndicator } from '../ServerStatusIndicator';
import { useServerStatus } from '@/app/_hooks/useServerStatus';

export function ServerStatusProvider({ children }: { children: React.ReactNode }) {
  const {
    showServerDownModal,
    isChecking,
    retryConnection,
    dismissServerDownModal,
  } = useServerStatus();

  return (
    <>
      {children}
      <ServerStatusIndicator />
      <ServerDownModal
        isOpen={showServerDownModal}
        onRetry={retryConnection}
        onDismiss={dismissServerDownModal}
        isRetrying={isChecking}
      />
    </>
  );
}
