'use client';

import { useColorMode } from '@/components/ui/color-mode';
import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';

export function ThemeInitializer() {
  const searchParams = useSearchParams();
  const { setColorMode } = useColorMode();

  useEffect(() => {
    // Get theme from query parameters
    const themeParam = searchParams.get('theme');
    
    if (themeParam === 'dark') {
      setColorMode('dark');
    } else if (themeParam === 'light') {
      setColorMode('light');
    }
    // If no theme param, keep the default (light)
  }, [searchParams, setColorMode]);

  return null;
}
