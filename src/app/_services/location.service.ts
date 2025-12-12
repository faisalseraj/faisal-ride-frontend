import { call } from "./index";

export interface ILocation {
  address: string;
  city?: string;
  state?: string;
  zip?: string;
  lat?: string | null;
  lng?: string | null;
  miles?: string;
}

/**
 * Get current location from browser (legacy function - use useLocation hook instead)
 * @deprecated Use useLocation hook instead for better functionality
 */
export const getCurrentLocation = (): Promise<ILocation> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude.toString(),
          lng: position.coords.longitude.toString(),
          address: '', // Will be filled by geocoding if needed
        });
      },
      (error) => {
        // Provide more specific error messages
        let errorMessage = 'Unable to access location';
        if (error.code === 1) {
          errorMessage = 'Location access denied. Please enable location access in your browser settings.';
        } else if (error.code === 2) {
          errorMessage = 'Location unavailable. Please check your GPS settings.';
        } else if (error.code === 3) {
          errorMessage = 'Location request timed out. Please try again.';
        }
        
        const enhancedError = new Error(errorMessage);
        (enhancedError as any).code = error.code;
        reject(enhancedError);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000, // Increased timeout
        maximumAge: 300000, // 5 minutes
      }
    );
  });
};

/**
 * Watch location changes and call callback
 */
export const watchLocation = (
  onLocationUpdate: (location: ILocation) => void,
  onError?: (error: GeolocationPositionError) => void
): number | null => {
  if (!navigator.geolocation) {
    onError?.(new GeolocationPositionError());
    return null;
  }

  return navigator.geolocation.watchPosition(
    (position) => {
      onLocationUpdate({
        lat: position.coords.latitude.toString(),
        lng: position.coords.longitude.toString(),
        address: '', // Will be filled by geocoding if needed
      });
    },
    (error) => {
      onError?.(error);
    },
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 30000, // 30 seconds
    }
  );
};

/**
 * Stop watching location
 */
export const clearLocationWatch = (watchId: number): void => {
  navigator.geolocation.clearWatch(watchId);
};
