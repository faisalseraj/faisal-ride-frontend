'use client';

import { Center, Progress } from '@chakra-ui/react';
import React, { createContext, useContext, useState } from 'react';

import { PasswordAndNameSetup } from '../_components/Shared/PasswordAndNameSetup';
import { SplashScreen } from '../_components/SplashScreen';
import { useGlobalHighlight } from '../_hooks/useGlobalHighlight';
import { usePathname } from 'next/navigation';
import { useSearchParamsUpdate } from '../_hooks/useQueryParams';
import { useSelf } from '../_hooks/useSelf';
import { useSyncLocation } from '../_components/maps/useSyncLocation';

interface GlobalContext {
  globalSearch: any;
  setGlobalSearch: any;
}

const GlobalContext = createContext<GlobalContext>({
  globalSearch: '',
  setGlobalSearch: () => {},
});

const GlobalContextProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { selfOnlyLoading, self } = useSelf();
  const pathname = usePathname();
  const { getParam } = useSearchParamsUpdate();
  const [globalSearch, setGlobalSearch] = useState(getParam('search') || '');
  useGlobalHighlight(globalSearch as string);
  useSyncLocation();
  console.log(self, 'self');
  const hasToBEShown =
    !pathname.startsWith('/auth') &&
    !pathname.startsWith('/404') &&
    !pathname.startsWith('/tow-invite') &&
    !pathname.includes('new') &&
    self?.id
      ? self?.isDefaultPassword &&
        (self?.userType === 'parking-spaces-provider-employee' ||
          self?.userType === 'parking-spaces-provider-manager' ||
          self?.userType === 'parking-spaces-provider-owner' ||
          self?.userType === 'tow-requester')
      : false;
  return (
    <GlobalContext.Provider
      value={{
        globalSearch,
        setGlobalSearch,
      }}
    >
      {selfOnlyLoading && <SplashScreen isLoading={selfOnlyLoading} message="Loading your parking experience..." />}
      {hasToBEShown ? <PasswordAndNameSetup key={self?.firstName + self?.lastName! + self?.phoneNumber} /> : null}
      {children}
    </GlobalContext.Provider>
  );
};

const useGlobalProvider = () => {
  const context = useContext(GlobalContext);
  if (!context) {
    throw new Error('useGlobalProvider must be used within a GlobalContextProvider');
  }
  return context;
};

export { GlobalContextProvider, useGlobalProvider };
