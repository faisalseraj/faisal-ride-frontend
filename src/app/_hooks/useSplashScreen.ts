import { useCallback, useEffect, useState } from 'react';

interface UseSplashScreenOptions {
  minDisplayTime?: number; // Minimum time to show splash screen (ms)
  maxDisplayTime?: number; // Maximum time to show splash screen (ms)
  onComplete?: () => void;
}

export const useSplashScreen = (isLoading: boolean, options: UseSplashScreenOptions = {}) => {
  const {
    minDisplayTime = 2000, // 2 seconds minimum
    maxDisplayTime = 5000, // 5 seconds maximum
    onComplete
  } = options;

  const [showSplash, setShowSplash] = useState(true);
  const [splashComplete, setSplashComplete] = useState(false);
  const [startTime] = useState(Date.now());

  const handleComplete = useCallback(() => {
    const elapsed = Date.now() - startTime;
    const remainingTime = Math.max(0, minDisplayTime - elapsed);
    
    setTimeout(() => {
      setSplashComplete(true);
      onComplete?.();
      
      // Hide splash after a brief delay
      setTimeout(() => {
        setShowSplash(false);
      }, 300);
    }, remainingTime);
  }, [startTime, minDisplayTime, onComplete]);

  // Auto-hide after max display time
  useEffect(() => {
    if (isLoading) return;
    
    const timer = setTimeout(() => {
      if (!splashComplete) {
        handleComplete();
      }
    }, maxDisplayTime);

    return () => clearTimeout(timer);
  }, [isLoading, splashComplete, maxDisplayTime, handleComplete]);

  // Reset splash when loading starts
  useEffect(() => {
    if (isLoading) {
      setShowSplash(true);
      setSplashComplete(false);
    }
  }, [isLoading]);

  return {
    showSplash: showSplash && (isLoading || !splashComplete),
    isLoading,
    handleComplete
  };
};
