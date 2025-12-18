import React, { useState, useRef, useEffect } from 'react';
import { syncLocation } from '@/app/_services/users.service';
import { useQuery } from '@tanstack/react-query';
import { useSelf } from '@/app/_hooks/useSelf';

const STORAGE_KEY = 'last_synced_location';
const MIN_DISTANCE_METERS = 100; // Only sync if moved more than 100 meters

interface StoredLocation {
  latitude: number;
  longitude: number;
  timestamp: number;
}

/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in meters
 */
function calculateDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000; // Earth's radius in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Get last synced location from localStorage
 */
function getLastSyncedLocation(): StoredLocation | null {
  if (typeof window === 'undefined') return null;
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as StoredLocation;
      // Validate stored data
      if (
        typeof parsed.latitude === 'number' &&
        typeof parsed.longitude === 'number' &&
        typeof parsed.timestamp === 'number' &&
        !isNaN(parsed.latitude) &&
        !isNaN(parsed.longitude)
      ) {
        return parsed;
      }
    }
  } catch (error) {
    console.error('Error reading last synced location from localStorage:', error);
  }
  return null;
}

/**
 * Save synced location to localStorage
 */
function saveLastSyncedLocation(location: { latitude: number; longitude: number }): void {
  if (typeof window === 'undefined') return;
  
  try {
    const stored: StoredLocation = {
      ...location,
      timestamp: Date.now(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  } catch (error) {
    console.error('Error saving last synced location to localStorage:', error);
  }
}

/**
 * Check if location has changed significantly (more than MIN_DISTANCE_METERS)
 */
function shouldSyncLocation(
  currentLocation: { latitude: number; longitude: number },
  lastSyncedLocation: StoredLocation | null
): boolean {
  if (!lastSyncedLocation) {
    return true; // No previous location, sync it
  }

  const distanceMeters = calculateDistanceMeters(
    currentLocation.latitude,
    currentLocation.longitude,
    lastSyncedLocation.latitude,
    lastSyncedLocation.longitude
  );

  return distanceMeters >= MIN_DISTANCE_METERS;
}

export const useSyncLocation = () => {
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [shouldSync, setShouldSync] = useState(false);
  const { self } = useSelf();
  const lastSyncedLocationRef = useRef<StoredLocation | null>(null);
  const watchIdRef = useRef<number | null>(null);
  
  // Initialize last synced location from localStorage
  useEffect(() => {
    if (self?.id && typeof window !== 'undefined') {
      lastSyncedLocationRef.current = getLastSyncedLocation();
    }
  }, [self?.id]);

  // Watch for location changes
  useEffect(() => {
    if (self?.id) {
      if (navigator.geolocation) {
        // Use watchPosition for continuous updates, but we'll throttle it
        watchIdRef.current = navigator.geolocation.watchPosition(
          (pos) => {
            const newLocation = { 
              latitude: pos.coords.latitude, 
              longitude: pos.coords.longitude 
            };
            
            setLocation(newLocation);
            
            // Check if we should sync this location
            const needsSync = shouldSyncLocation(newLocation, lastSyncedLocationRef.current);
            setShouldSync(needsSync);
          },
          (error) => {
            console.error('Error getting location:', error);
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 30000, // Accept cached location up to 30 seconds old
          }
        );
      }
    }

    // Cleanup watchPosition on unmount
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, [self?.id]);

  const { isLoading, isFetching, isSuccess, isError, data, error, refetch, isRefetching } = useQuery({
    queryKey: ['sync location', location?.latitude, location?.longitude],
    queryFn: async () => {
      if (!location) throw new Error('Location not available');
      
      // Backend expects: { location: { latitude: number, longitude: number } }
      const result = await syncLocation({ 
        location: {
          latitude: location.latitude,
          longitude: location.longitude,
        }
      });
      
      // Save successful sync to localStorage
      if (location) {
        saveLastSyncedLocation(location);
        lastSyncedLocationRef.current = {
          ...location,
          timestamp: Date.now(),
        };
        setShouldSync(false); // Reset sync flag after successful sync
      }
      
      return result;
    },
    staleTime: Infinity,
    enabled: !!self?.id && !!location?.latitude && !!location?.longitude && shouldSync,
    retry: 1, // Reduced retries since we're being more selective
    retryDelay: 2000,
  });

  return {
    isLoading,
    isFetching,
    isSuccess,
    isError,
    data,
    error,
    refetch,
    isRefetching,
    location,
    shouldSync, // Expose whether sync is needed (for debugging)
  };
};
