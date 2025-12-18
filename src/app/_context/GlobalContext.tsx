'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, useRef } from 'react';

import { SplashScreen } from '../_components/SplashScreen';
import { useGlobalHighlight } from '../_hooks/useGlobalHighlight';
import { useSearchParams } from 'next/navigation';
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
  const { selfOnlyLoading } = useSelf();
  const searchParams = useSearchParams();
  const [globalSearch, setGlobalSearch] = useState('');
  const isInitialized = useRef(false);
  
  // Initialize globalSearch from URL params only once on mount
  useEffect(() => {
    if (!isInitialized.current) {
      const searchParam = searchParams?.get('search');
      if (searchParam) {
        setGlobalSearch(searchParam);
      }
      isInitialized.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount - searchParams intentionally excluded to prevent re-renders

  // Sync globalSearch with URL params when they change externally (but not from our own updates)
  const prevSearchParamRef = useRef<string>('');
  useEffect(() => {
    if (isInitialized.current) {
      const searchParam = searchParams?.get('search') || '';
      // Only update if the actual search value changed, not just the searchParams object
      if (prevSearchParamRef.current !== searchParam) {
        prevSearchParamRef.current = searchParam;
        setGlobalSearch(searchParam);
      }
    }
  }, [searchParams]); // Only depend on searchParams, not globalSearch to avoid loops

  useGlobalHighlight(globalSearch as string);
  useSyncLocation();

  // Memoize context value to prevent unnecessary re-renders of consumers
  const contextValue = useMemo(
    () => ({
      globalSearch,
      setGlobalSearch,
    }),
    [globalSearch]
  );

  return (
    <GlobalContext.Provider value={contextValue}>
      {selfOnlyLoading && <SplashScreen isLoading={selfOnlyLoading} message="Loading your parking experience..." />}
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
