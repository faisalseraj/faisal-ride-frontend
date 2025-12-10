'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { ApiFailureProvider } from '../_context/ApiFailureContext';
import { ChatProvider } from '../_context/ChatContext';
import { EnhancedServerStatusProvider } from './Providers/EnhancedServerStatusProvider';
import { GlobalContextProvider } from '../_context/GlobalContext';
import { Provider } from '@/components/ui/provider';
import { ServiceWorkerProvider } from './Providers/serviceWorkerProvider';
import SocketProvider from '../_context/SocketContext';
import { Suspense } from 'react';
import { ThemeInitializer } from './ThemeInitializer';
import { Toaster } from '@/components/ui/toaster';
import { TowRequestAssignmentProvider } from '../_context/TowRequestAssignmentContext';
import { useEffect } from 'react';
import { usePushNotifications } from '../_hooks/usePushNotifications';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: true,
      staleTime: 10000,
    },
  },
});

const PushNotificationInitializer = () => {
  usePushNotifications();

  return <></>;
};

export function ClientProviders({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      {/* <SessionProvider> */}
      <Provider attribute="class" defaultTheme="light" enableSystem={true} disableTransitionOnChange={false}>
        <Suspense fallback={null}>
          <ThemeInitializer />
          <GlobalContextProvider>
            <ApiFailureProvider>
              <SocketProvider>
                <ChatProvider>
                  <TowRequestAssignmentProvider>
                    <EnhancedServerStatusProvider>
                      <Toaster />
                      <ServiceWorkerProvider />
                      {/* <SocketDebugger /> */}
                      <PushNotificationInitializer />
                      {children}
                    </EnhancedServerStatusProvider>
                  </TowRequestAssignmentProvider>
                </ChatProvider>
              </SocketProvider>
            </ApiFailureProvider>
          </GlobalContextProvider>
        </Suspense>
      </Provider>
      {/* </SessionProvider> */}
    </QueryClientProvider>
  );
}
