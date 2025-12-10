'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { toaster } from '@/components/ui/toaster';
import { useGoogleMaps } from '@/app/_hooks/useGoogleMaps';

export interface LocationData {
  lat: number;
  lng: number;
  address: string;
  city: string;
  state: string;
  zip: string;
  county?: string;
}

export interface LocationState {
  isSupported: boolean;
  permission: PermissionState | null;
  isLoading: boolean;
  error: string | null;
  location: LocationData | null;
  isGoogleMapsLoaded: boolean;
  googleMapsError: string | null;
}

export const useLocation = () => {
  const { isLoaded: isGoogleMapsLoaded, loadError: googleMapsError } = useGoogleMaps();

  const [state, setState] = useState<LocationState>({
    isSupported: false,
    permission: null,
    isLoading: false,
    error: null,
    location: null,
    isGoogleMapsLoaded: false,
    googleMapsError: null,
  });

  // Refs to prevent duplicate operations and toasters
  const hasShownPermissionDialog = useRef(false);
  const hasCheckedPermission = useRef(false);
  const isRequestingLocation = useRef(false);

  // Update Google Maps state
  useEffect(() => {
    setState((prev) => ({
      ...prev,
      isGoogleMapsLoaded,
      googleMapsError: googleMapsError?.message || null,
    }));
  }, [isGoogleMapsLoaded, googleMapsError]);

  // Check if geolocation is supported
  useEffect(() => {
    const isSupported = 'geolocation' in navigator;
    setState((prev) => ({ ...prev, isSupported }));
  }, []);

  // Geocode coordinates to get address
  const geocodeCoordinates = useCallback(
    async (lat: number, lng: number): Promise<LocationData> => {
      // Check if Google Maps is available
      if (!isGoogleMapsLoaded || googleMapsError) {
        // Fallback: return basic coordinates if Google Maps is not available
        return {
          lat,
          lng,
          address: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
          city: '',
          state: '',
          zip: '',
          county: '',
        };
      }

      return new Promise((resolve) => {
        console.log('Geocoding coordinates:', { lat, lng });
        console.log('Google Maps loaded:', isGoogleMapsLoaded);
        console.log('Google Maps error:', googleMapsError);
        console.log('Window google maps available:', typeof window !== 'undefined' && window.google?.maps);
        
        // Check if Google Maps is actually available
        if (typeof window !== 'undefined' && window.google?.maps) {
          const geocoder = new google.maps.Geocoder();
          geocoder.geocode({ location: { lat, lng } }, (results, status) => {
            console.log('Geocoding results:', { status, results });
            
            if (status === 'OK' && results?.[0]) {
              const result = results[0];
              const components = result.address_components || [];

              // Apply development/testing overrides if needed
              const finalLat =
                process.env.NEXT_PUBLIC_SERVER_TYPE === 'LOCAL' || process.env.NEXT_PUBLIC_SERVER_TYPE === 'TESTING'
                  ? 34.741461507057376
                  : lat;

              const locationData = {
                lat: finalLat,
                lng,
                address: result.formatted_address || `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
                city: components.find((c) => c.types.includes('locality'))?.long_name || '',
                state: components.find((c) => c.types.includes('administrative_area_level_1'))?.short_name || '',
                zip: components.find((c) => c.types.includes('postal_code'))?.long_name || '',
                county: components.find((c) => c.types.includes('administrative_area_level_2'))?.long_name || '',
              };
              
              console.log('Resolved location data:', locationData);
              resolve(locationData);
            } else {
              // Fallback if geocoding fails
              const fallbackData = {
                lat,
                lng,
                address: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
                city: '',
                state: '',
                zip: '',
                county: '',
              };
              console.log('Geocoding failed, using fallback:', fallbackData);
              resolve(fallbackData);
            }
          });
        } else {
          // Fallback if Google Maps is not available
          const fallbackData = {
            lat,
            lng,
            address: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
            city: '',
            state: '',
            zip: '',
            county: '',
          };
          console.log('Google Maps not available, using fallback:', fallbackData);
          resolve(fallbackData);
        }
      });
    },
    [isGoogleMapsLoaded, googleMapsError]
  );

  // Check current permission status and get location if granted
  const checkPermission = useCallback(async () => {
    if (!state.isSupported || hasCheckedPermission.current) {
      return;
    }

    hasCheckedPermission.current = true;
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      // Check if we can query permissions
      if ('permissions' in navigator) {
        const permission = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
        setState((prev) => ({ ...prev, permission: permission.state }));
      }

      // Try to get current position to test permission
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000, // 5 minutes
        });
      });

      // If we get here, permission is granted - now get the full location data
      const { latitude, longitude } = position.coords;
      const locationData = await geocodeCoordinates(latitude, longitude);
      
      console.log('Location data from permission check:', locationData);

      setState((prev) => ({
        ...prev,
        location: locationData,
        permission: 'granted',
        isLoading: false,
        error: null,
      }));

      return locationData;
    } catch (error: any) {
      let errorMessage = 'Unable to access location';
      let permissionState: PermissionState = 'denied';

      if (error.code === 1) {
        errorMessage = 'Location access denied. Please enable location access in your browser settings.';
        permissionState = 'denied';
      } else if (error.code === 2) {
        errorMessage = 'Location unavailable. Please check your GPS settings.';
        permissionState = 'denied';
      } else if (error.code === 3) {
        errorMessage = 'Location request timed out. Please try again.';
        permissionState = 'denied';
      }

      setState((prev) => ({
        ...prev,
        permission: permissionState,
        isLoading: false,
        error: errorMessage,
      }));

      throw error;
    }
  }, [state.isSupported, geocodeCoordinates]);

  // Request location permission and get current location
  const requestLocation = useCallback(async (): Promise<LocationData> => {
    if (!state.isSupported || isRequestingLocation.current) {
      throw new Error('Geolocation is not supported by this browser or request already in progress');
    }

    isRequestingLocation.current = true;
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 300000, // 5 minutes
        });
      });

      const { latitude, longitude } = position.coords;

      // Geocode the coordinates to get address
      const locationData = await geocodeCoordinates(latitude, longitude);

      console.log('Location data from geocoding:', locationData);

      setState((prev) => ({
        ...prev,
        location: locationData,
        permission: 'granted',
        isLoading: false,
        error: null,
      }));

      // Reset the requesting flag
      isRequestingLocation.current = false;
      return locationData;
    } catch (error: any) {

      let errorMessage = 'Unable to access location';
      let permissionState: PermissionState = 'denied';

      if (error.code === 1) {
        errorMessage = 'Location access denied. Please enable location access in your browser settings.';
        permissionState = 'denied';
      } else if (error.code === 2) {
        errorMessage = 'Location unavailable. Please check your GPS settings.';
        permissionState = 'denied';
      } else if (error.code === 3) {
        errorMessage = 'Location request timed out. Please try again.';
        permissionState = 'denied';
      }

      setState((prev) => ({
        ...prev,
        permission: permissionState,
        isLoading: false,
        error: errorMessage,
      }));

      // Reset the requesting flag
      isRequestingLocation.current = false;
      throw error;
    }
  }, [state.isSupported, geocodeCoordinates]);

  // Validate location data
  const validateLocation = useCallback((location: Partial<LocationData>): boolean => {
    return !!(location.lat && location.lng && location.address && location.address.trim() !== '');
  }, []);

  // Show permission request dialog
  const showPermissionDialog = useCallback(() => {
    if (hasShownPermissionDialog.current) {
      return; // Prevent duplicate toasters
    }

    hasShownPermissionDialog.current = true;
    toaster.create({
      title: 'Location Access Required',
      description:
        'This app needs access to your location to create tow requests. Please enable location access in your browser settings.',
      type: 'warning',
      duration: 8000,
      action: {
        label: 'Try Again',
        onClick: () => {
          hasShownPermissionDialog.current = false; // Reset flag when trying again
          requestLocation();
        },
      },
    });
  }, [requestLocation]);

  // Manual permission request function
  const requestPermission = useCallback(async () => {
    try {
      const locationData = await requestLocation();
      return locationData;
    } catch (error) {
      // Show permission dialog if location request fails
      showPermissionDialog();
      throw error;
    }
  }, [requestLocation, showPermissionDialog]);

  // Auto-request location on mount if supported and Google Maps is loaded
  useEffect(() => {
    if (state.isSupported && !state.location && !state.isLoading && !hasCheckedPermission.current && isGoogleMapsLoaded) {
      checkPermission();
    }
  }, [state.isSupported, state.location, state.isLoading, checkPermission, isGoogleMapsLoaded]);

  // Auto-request location when permission is granted but no location data yet
  useEffect(() => {
    if (state.permission === 'granted' && !state.location && !state.isLoading && isGoogleMapsLoaded) {
      console.log('Permission granted but no location data, requesting location...');
      requestLocation();
    }
  }, [state.permission, state.location, state.isLoading, isGoogleMapsLoaded, requestLocation]);

  // Auto-request location when permission is denied
  useEffect(() => {
    if (state.permission === 'denied' && !hasShownPermissionDialog.current) {
      showPermissionDialog();
    }
  }, [state.permission, showPermissionDialog]);

  // Legacy compatibility - for components that expect useCurrentUserAddress interface
  const address = state.location;
  const loading = state.isLoading;
  const error = state.error;

  return {
    // New comprehensive interface
    ...state,
    requestLocation,
    requestPermission,
    checkPermission,
    validateLocation,
    showPermissionDialog,
    geocodeCoordinates,

    // Legacy compatibility
    address,
    loading,
    error,
  };
};
