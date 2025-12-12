/**
 * Service Worker Utilities
 * Handles service worker registration, updates, and cache management
 */

// Global flag to prevent multiple registrations
let isRegistering = false;

// Global update callback
let updateCallback: ((show: boolean) => void) | null = null;

export const setUpdateCallback = (callback: (show: boolean) => void) => {
  updateCallback = callback;
};

// Send message to service worker
const sendMessageToServiceWorker = (message: any) => {
  if (typeof window === 'undefined' || !navigator.serviceWorker) return;
  
  navigator.serviceWorker.ready.then((registration) => {
    if (registration.active) {
      registration.active.postMessage(message);
    }
  });
};


// Manual server health check
export const checkServerHealth = () => {
  sendMessageToServiceWorker({ type: 'CHECK_SERVER' });
};

// Start health checks
export const startHealthChecks = () => {
  sendMessageToServiceWorker({ type: 'START_HEALTH_CHECKS' });
};

// Stop health checks
export const stopHealthChecks = () => {
  sendMessageToServiceWorker({ type: 'STOP_HEALTH_CHECKS' });
};

// Check if update prompt was already shown in this session
const hasShownUpdatePrompt = () => {
  if (typeof window === 'undefined') return false;
  return sessionStorage.getItem('sw-update-prompt-shown') === 'true';
};

const setUpdatePromptShown = () => {
  if (typeof window !== 'undefined') {
    sessionStorage.setItem('sw-update-prompt-shown', 'true');
  }
};

// Listen for cache clearing notifications from service worker
const setupServiceWorkerMessageListener = () => {
  if (typeof window === 'undefined' || !navigator.serviceWorker) return;

  navigator.serviceWorker.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'CACHE_CLEARED') {
      console.log('🔄 Service Worker cleared caches:', event.data.reason);
      
      // Show user notification about cache clearing
      if (event.data.reason === 'SERVER_DOWN') {
        console.warn('⚠️ Server appears to be down, caches have been cleared');
        // You can add a toast notification here if needed
      }
    }
    
  });
};

export const registerServiceWorker = async (): Promise<ServiceWorkerRegistration | null> => {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    console.warn('Service Worker not supported');
    return null;
  }

  // Prevent multiple simultaneous registrations
  if (isRegistering) {
    console.log('🔄 Service Worker registration already in progress');
    return null;
  }

  isRegistering = true;

  // Setup message listener for service worker communications
  setupServiceWorkerMessageListener();

  // Clear old caches to ensure fresh content
  if ('caches' in window) {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames.map(cacheName => caches.delete(cacheName)));
    console.log('🧹 Old caches cleared');
  }

  try {
    // Use single service worker for both development and production
    const swPath = '/service-worker.js';
    const registration = await navigator.serviceWorker.register(swPath);
    console.log(`✅ Service Worker registered successfully: ${swPath}`);

    // Handle updates - only add listener once
    if (!(registration as any).updateFound) {
      (registration as any).updateFound = true;
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller && !hasShownUpdatePrompt()) {
              setUpdatePromptShown();
              console.log('🔄 New service worker available');
              
              // Show custom update modal
              if (updateCallback) {
                updateCallback(true);
              } else {
                // Fallback to confirm dialog if no callback is set
                if (confirm('New version available! Reload to update?')) {
                  window.location.reload();
                }
              }
            }
          });
        }
      });
    }

    isRegistering = false;
    return registration;
  } catch (error) {
    console.error('❌ Service Worker registration failed:', error);
    isRegistering = false;
    return null;
  }
};

export const unregisterServiceWorker = async (): Promise<boolean> => {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return false;
  }

  try {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registrations.map(registration => registration.unregister()));
    console.log('🗑️ Service Workers unregistered');
    return true;
  } catch (error) {
    console.error('❌ Failed to unregister Service Workers:', error);
    return false;
  }
};

export const clearServiceWorkerCache = async (): Promise<boolean> => {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return false;
  }

  try {
    // Clear browser cache
    if ('caches' in window) {
      const cacheNames = await caches.keys();
      await Promise.all(cacheNames.map(cacheName => caches.delete(cacheName)));
    }

    // Clear service worker cache
    const registration = await navigator.serviceWorker.ready;
    if (registration.active) {
      registration.active.postMessage({ type: 'CLEAR_CACHE' });
    }

    console.log('🧹 Service Worker cache cleared');
    return true;
  } catch (error) {
    console.error('❌ Failed to clear Service Worker cache:', error);
    return false;
  }
};

export const forceServiceWorkerUpdate = async (): Promise<boolean> => {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return false;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    if (registration.waiting) {
      registration.waiting.postMessage({ type: 'SKIP_WAITING' });
      console.log('🔄 Service Worker update forced');
      return true;
    }
    return false;
  } catch (error) {
    console.error('❌ Failed to force Service Worker update:', error);
    return false;
  }
};

// Development helper - add to window for debugging
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  (window as any).swUtils = {
    register: registerServiceWorker,
    unregister: unregisterServiceWorker,
    clearCache: clearServiceWorkerCache,
    forceUpdate: forceServiceWorkerUpdate,
  };
}
