'use client';

import { clearLocationWatch, updateTowOperatorLocation, watchLocation } from '@/app/_services/location.service';
import { useCallback, useEffect, useRef, useState } from 'react';

import { toaster } from '@/components/ui/toaster';
import { useLocation } from '@/app/_hooks/useLocation';
import { useMutation } from '@tanstack/react-query';
import { useSelf } from '@/app/_hooks/useSelf';
import { useSocketContext } from '@/app/_context/SocketContext';

interface Location {
  lat: number;
  lng: number;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  distance?: string;
  county?: string;
}


interface SocketLocationUpdate {
  towRequestId: string;
  location: Location;
  updatedAt: string;
  towOperatorId: string;
}

export function useTowOperatorLocation(towRequestId?: string) {
  const { socket } = useSocketContext();
  const { self } = useSelf();
  const { geocodeCoordinates } = useLocation();
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [watchId, setWatchId] = useState<number | null>(null);
  const testIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const geocodeCoordinatesRef = useRef(geocodeCoordinates);
  const updateLocationRef = useRef<((location: Location) => Promise<void>) | null>(null);
  const isTrackingRef = useRef(isTracking);
  const hasLocationChangedRef = useRef<((lat: number, lng: number) => boolean) | null>(null);
  // Refs for rate limiting in production mode
  const lastUpdateTimeRef = useRef<number>(0);
  const isUpdatingRef = useRef<boolean>(false);
  
  // Cache for previous location to compare with current location
  const lastSentLocationRef = useRef<{ lat: number; lng: number } | null>(null);
  
  // Minimum distance threshold in meters to trigger an update (10 meters)
  const MIN_DISTANCE_THRESHOLD_METERS = 10;
  
  // Check if we're in LOCAL testing mode
  const isLocalMode = process.env.NEXT_PUBLIC_SERVER_TYPE === 'LOCAL';
  
  // Calculate distance between two coordinates using Haversine formula (returns distance in meters)
  const calculateDistance = useCallback((lat1: number, lng1: number, lat2: number, lng2: number): number => {
    const R = 6371000; // Earth's radius in meters
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c; // Distance in meters
  }, []);
  
  // Check if location has changed significantly
  const hasLocationChanged = useCallback((currentLat: number, currentLng: number): boolean => {
    const lastLocation = lastSentLocationRef.current;
    
    // If no previous location, consider it changed (first update)
    if (!lastLocation) {
      return true;
    }
    
    // Calculate distance between previous and current location
    const distance = calculateDistance(
      lastLocation.lat,
      lastLocation.lng,
      currentLat,
      currentLng
    );
    
    // Only update if distance is greater than threshold
    return distance >= MIN_DISTANCE_THRESHOLD_METERS;
  }, [calculateDistance]);

  // API mutation for updating location - prevent refetches
  const updateLocationMutation = useMutation({
    mutationFn: async (location: Location) => {
      if (!towRequestId) throw new Error('Tow request ID is required');      
      return updateTowOperatorLocation(towRequestId, location as any);
    },
    // Don't invalidate queries to prevent page refresh
    onSuccess: () => {
      // Silently update - no toaster, no refetch
    },
    onError: (error) => {
      console.error('Location update error:', error);
    },
  });

  // Update location via API (socket emission is handled by backend)
  const updateLocation = useCallback(async (location: Location) => {
    if (!towRequestId || !self?._id) return;

    // Check if location has actually changed
    const lat = Number(location.lat);
    const lng = Number(location.lng);
    
    if (!hasLocationChanged(lat, lng)) {
      // Location hasn't changed significantly, skip update
      console.log('[Location] Skipping update - location unchanged');
      return;
    }

    try {
      // Update via API - the backend will handle socket emission
      await updateLocationMutation.mutateAsync(location);

      // Update cache with new location after successful send
      lastSentLocationRef.current = { lat, lng };
      
      setCurrentLocation(location);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Error updating location:', error);
    }
  }, [towRequestId, self?._id, updateLocationMutation, hasLocationChanged]);

  // Update refs when values change - update refs directly without dependencies
  geocodeCoordinatesRef.current = geocodeCoordinates;
  updateLocationRef.current = updateLocation;
  isTrackingRef.current = isTracking;
  hasLocationChangedRef.current = hasLocationChanged;

  // Start location tracking - sets the tracking state
  const startTracking = useCallback(() => {
    if (!towRequestId || !self?._id || !socket) return;

    setIsTracking(true);
    
    // Join the tow request room for location tracking
    // socket.emit('joinTowRequestRoom', { towRequestId });
    
    toaster.create({
      title: 'Tracking Started',
      description: 'Location tracking is now active',
      type: 'success',
      duration: 3000,
    });
  }, [towRequestId, self?._id, socket]);

  // Stop location tracking
  const stopTracking = useCallback(() => {
    if (!towRequestId || !self?._id || !socket) return;

    setIsTracking(false);
    
    // Clear location watch
    if (watchId !== null) {
      clearLocationWatch(watchId);
      setWatchId(null);
    }
    
    // Clear test interval if running
    if (testIntervalRef.current !== null) {
      clearInterval(testIntervalRef.current);
      testIntervalRef.current = null;
    }
    
    // Reset rate limiting refs
    lastUpdateTimeRef.current = 0;
    isUpdatingRef.current = false;
    
    // Leave the tow request room
    // socket.emit('leaveTowRequestRoom', { towRequestId });
    
    toaster.create({
      title: 'Tracking Stopped',
      description: 'Location tracking has been stopped',
      type: 'info',
      duration: 3000,
    });
  }, [towRequestId, self?._id, socket, watchId]);

  // Listen for location updates from other users
  useEffect(() => {
    if (!socket || !towRequestId) return;

    const handleLocationUpdate = (data: SocketLocationUpdate) => {
      if (data.towRequestId === towRequestId) {
        setCurrentLocation(data.location);
        setLastUpdate(new Date(data.updatedAt));
      }
    };

    const handleLocationUpdateConfirmed = (data: { towRequestId: string; location: Location; updatedAt: string }) => {
      if (data.towRequestId === towRequestId) {
        setCurrentLocation(data.location);
        setLastUpdate(new Date(data.updatedAt));
      }
    };

    const handleLocationUpdateError = (error: { message: string }) => {
      toaster.create({
        title: 'Location Update Error',
        description: error.message,
        type: 'error',
        duration: 5000,
      });
    };

    const handleStartLocationTracking = (data: { towRequestId: string; operatorId: string; message: string }) => {
      if (data.towRequestId === towRequestId && data.operatorId === self?._id) {
        console.log('Starting location tracking for tow request:', data.towRequestId);
        startTracking();
        
        toaster.create({
          title: 'Location Tracking Started',
          description: 'Your location will now be tracked for this tow request',
          type: 'success',
          duration: 5000,
        });
      }
    };

    // Listen for location updates
    socket.on('towOperatorLocationUpdated', handleLocationUpdate);
    socket.on('startLocationTracking', handleStartLocationTracking);

    return () => {
      socket.off('towOperatorLocationUpdated', handleLocationUpdate);
      socket.off('startLocationTracking', handleStartLocationTracking);
    };
  }, [socket, towRequestId, self?._id, startTracking]);

  // Handle location tracking when isTracking state changes
  useEffect(() => {
    // Early return if not tracking
    if (!isTracking || !towRequestId || !self?._id) {
      // Clean up if we were tracking before
      if (watchId !== null) {
        clearLocationWatch(watchId);
        setWatchId(null);
      }
      if (testIntervalRef.current !== null) {
        clearInterval(testIntervalRef.current);
        testIntervalRef.current = null;
      }
      // Reset rate limiting refs when stopping
      lastUpdateTimeRef.current = 0;
      isUpdatingRef.current = false;
      // Clear location cache when stopping tracking
      lastSentLocationRef.current = null;
      return;
    }

    // Prevent multiple intervals/watches from being created
    if (testIntervalRef.current !== null || watchId !== null) {
      return;
    }

    // For LOCAL testing mode: send hardcoded coordinates every 5 seconds
    if (isLocalMode) {
      // Route: Tow Operator Location → Pickup → Destination
      // Tow Operator: 34.94109813259727, 72.42925777378682
      // Pickup: 34.74146150705737, 72.42868040999997
      // Destination: 34.7181296143473, 72.34021998690271
      // Calculate smooth interpolation between points
      // Tow Operator: 34.94109813259727, 72.42925777378682
      // Pickup: 34.74146150705737, 72.42868040999997
      // Destination: 34.7181296143473, 72.34021998690271
      
      // Leg 1: Tow Operator → Pickup (15 points, 14 segments)
      const towOpLat = 34.94109813259727;
      const towOpLng = 72.42925777378682;
      const pickupLat = 34.74146150705737;
      const pickupLng = 72.42868040999997;
      const destLat = 34.7181296143473;
      const destLng = 72.34021998690271;
      
      // Interpolation for Leg 1 (tow operator to pickup) - 15 points total
      const leg1Segments = 14; // 14 segments for 15 points
      const leg1LatStep = (pickupLat - towOpLat) / leg1Segments;
      const leg1LngStep = (pickupLng - towOpLng) / leg1Segments;
      
      // Interpolation for Leg 2 (pickup to destination) - 15 points total
      const leg2Segments = 14; // 14 segments for 15 points
      const leg2LatStep = (destLat - pickupLat) / leg2Segments;
      const leg2LngStep = (destLng - pickupLng) / leg2Segments;
      
      // Build coordinates array
      const testCoordinates: Array<{ lat: number; lng: number }> = [];
      
      // Leg 1: Tow Operator Location → Pickup (15 points)
      for (let i = 0; i <= leg1Segments; i++) {
        testCoordinates.push({
          lat: towOpLat + leg1LatStep * i,
          lng: towOpLng + leg1LngStep * i,
        });
      }
      
      // Leg 2: Pickup → Destination (15 points, skip first as it's the same as pickup)
      for (let i = 1; i <= leg2Segments; i++) {
        testCoordinates.push({
          lat: pickupLat + leg2LatStep * i,
          lng: pickupLng + leg2LngStep * i,
        });
      }
      
      // Total: 15 + 14 = 29 points
      let testIndex = 0;
      let isSending = false; // Prevent concurrent sends

      const sendTestLocation = async () => {
        // Prevent concurrent API calls
        if (isSending) {
          console.log('[TEST MODE] Skipping - previous send in progress');
          return;
        }

        // Check if tracking is still active
        if (!isTrackingRef.current) {
          return;
        }

        isSending = true;
        const testLocation = testCoordinates[testIndex % testCoordinates.length];
        testIndex++;

        try {
          // Check if location has changed before sending
          if (!hasLocationChangedRef.current) {
            isSending = false;
            return;
          }
          
          const hasChanged = hasLocationChangedRef.current(testLocation.lat, testLocation.lng);
          
          if (!hasChanged) {
            console.log(`[TEST MODE] Skipping - location unchanged (${testIndex})`);
            isSending = false;
            return;
          }

          // Use refs to avoid dependency issues
          const geocodedLocation = await geocodeCoordinatesRef.current(testLocation.lat, testLocation.lng)
          // Update location via API using ref
          if (!updateLocationRef.current) {
            isSending = false;
            return;
          }
          
          await updateLocationRef.current({
            lat: testLocation.lat,
            lng: testLocation.lng,
            address: geocodedLocation.address,
            city: geocodedLocation.city,
            state: geocodedLocation.state,
            zip: geocodedLocation.zip,
            county: geocodedLocation.county,
          });

          // Update cache after successful send
          lastSentLocationRef.current = { lat: testLocation.lat, lng: testLocation.lng };

          console.log(`[TEST MODE] Sent test location ${testIndex}:`, testLocation);
        } catch (error) {
          console.error('[TEST MODE] Error sending test location:', error);
        } finally {
          isSending = false;
        }
      };

      // Start interval - wait 3 seconds before first send, then every 3 seconds
      const interval = setInterval(sendTestLocation, 3000);
      testIntervalRef.current = interval;

      return () => {
        if (interval) {
          clearInterval(interval);
          testIntervalRef.current = null;
        }
      };
    } else {
      // For production: watch real GPS location changes
      const MIN_UPDATE_INTERVAL = 1000; // Minimum 1 second between updates

      const newWatchId = watchLocation(
        async (location) => {
          // Rate limiting - prevent too many updates (throttle to 1 second minimum)
          const now = Date.now();
          const timeSinceLastUpdate = now - lastUpdateTimeRef.current;
          
          if (isUpdatingRef.current || timeSinceLastUpdate < MIN_UPDATE_INTERVAL) {
            // Skip this update if we're already updating or haven't waited long enough
            return;
          }

          // Check if tracking is still active
          if (!isTrackingRef.current) {
            return;
          }

          isUpdatingRef.current = true;
          lastUpdateTimeRef.current = now;

          try {
            const currentLat = Number(location.lat);
            const currentLng = Number(location.lng);
            
            // Check if location has changed before geocoding
            if (!hasLocationChangedRef.current) {
              isUpdatingRef.current = false;
              return;
            }
            
            const hasChanged = hasLocationChangedRef.current(currentLat, currentLng);
            
            if (!hasChanged) {
              // Location hasn't changed significantly, skip update
              console.log('[Location] Skipping update - location unchanged');
              isUpdatingRef.current = false;
              return;
            }
            
            // Use refs to avoid dependency issues
            const geocodedLocation = await geocodeCoordinatesRef.current(
              currentLat,
              currentLng
            );
            
            // Update location via API using ref
            if (!updateLocationRef.current) {
              isUpdatingRef.current = false;
              return;
            }
            
            await updateLocationRef.current({
              lat: geocodedLocation.lat,
              lng: geocodedLocation.lng,
              address: geocodedLocation.address,
              city: geocodedLocation.city,
              state: geocodedLocation.state,
              zip: geocodedLocation.zip,
              county: geocodedLocation.county,
            });
            
            // Update cache after successful send
            lastSentLocationRef.current = { lat: geocodedLocation.lat, lng: geocodedLocation.lng };
          } catch (error) {
            console.error('Error updating location from watch:', error);
          } finally {
            isUpdatingRef.current = false;
          }
        },
        (error) => {
          console.error('Location watch error:', error);
          toaster.create({
            title: 'Location Tracking Error',
            description: 'Unable to track your location. Please check your GPS settings.',
            type: 'error',
            duration: 5000,
          });
        }
      );
      
      if (newWatchId) {
        setWatchId(newWatchId);
      }

      return () => {
        if (newWatchId !== null) {
          clearLocationWatch(newWatchId);
          setWatchId(null);
        }
      };
    }
  }, [isTracking, towRequestId, self?._id, isLocalMode, watchId]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchId !== null) {
        clearLocationWatch(watchId);
      }
      if (testIntervalRef.current !== null) {
        clearInterval(testIntervalRef.current);
        testIntervalRef.current = null;
      }
      if (towRequestId && socket) {
        socket.emit('leaveTowRequestRoom', { towRequestId });
      }
    };
  }, [watchId, towRequestId, socket]);

  // Get current location from browser with geocoded address
  const getCurrentLocationFromBrowser = useCallback(async (): Promise<Location> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            
            // Geocode the coordinates to get full address information
            const geocodedLocation = await geocodeCoordinates(lat, lng);
            
            resolve({
              lat: geocodedLocation.lat,
              lng: geocodedLocation.lng,
              address: geocodedLocation.address,
              city: geocodedLocation.city,
              state: geocodedLocation.state,
              zip: geocodedLocation.zip,
              county: geocodedLocation.county,
            });
          } catch (error) {
            reject(error);
          }
        },
        (error) => {
          let errorMessage = 'Unable to access location';
          if (error.code === 1) {
            errorMessage = 'Location access denied. Please enable location access in your browser settings.';
          } else if (error.code === 2) {
            errorMessage = 'Location unavailable. Please check your GPS settings.';
          } else if (error.code === 3) {
            errorMessage = 'Location request timed out. Please try again.';
          }
          reject(new Error(errorMessage));
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 300000,
        }
      );
    });
  }, [geocodeCoordinates]);

  // Update location with current GPS coordinates
  const updateCurrentLocation = useCallback(async () => {
    try {
      const location = await getCurrentLocationFromBrowser();
      await updateLocation(location);
    } catch (error) {
      toaster.create({
        title: 'Location Access Denied',
        description: error instanceof Error ? error.message : 'Please enable location access to update your position',
        type: 'error',
        duration: 5000,
      });
    }
  }, [getCurrentLocationFromBrowser, updateLocation]);

  return {
    currentLocation,
    isTracking,
    lastUpdate,
    watchId,
    updateLocation,
    updateCurrentLocation,
    startTracking,
    stopTracking,
    isLoading: updateLocationMutation.isPending,
  };
}
