'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

import { useSelf } from '@/app/_hooks/useSelf';
import { useSocketContext } from '@/app/_context/SocketContext';

interface Location {
  lat: number;
  lng: number;
}

interface DemoConfig {
  towOperatorStart: Location;
  pickup: Location;
  destination: Location;
  duration: number; // in milliseconds
}

// Default demo coordinates as fallback
const DEFAULT_DEMO_COORDINATES: DemoConfig = {
  towOperatorStart: { lat: 34.94153975999998, lng: 72.42874144999999 },
  pickup: { lat: 34.74146150705737, lng: 72.42874090359842 },
  destination: { lat: 34.82426991249458, lng: 72.35068111572267 },
  duration: 120000, // 2 minutes for demo (slower, more realistic)
};

export function useTowOperatorDemo(towRequest?: any) {
  const { self } = useSelf();
  const { socket } = useSocketContext();
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [currentTowOperatorLocation, setCurrentTowOperatorLocation] = useState<Location | null>(null);
  const [isMoving, setIsMoving] = useState(false);
  const [progress, setProgress] = useState(0);

  // Calculate demo coordinates from tow request data
  const demoCoordinates = useCallback((): DemoConfig => {
    if (!towRequest) return DEFAULT_DEMO_COORDINATES;

    // Extract coordinates from tow request
    const pickup = towRequest.location || towRequest.pickup;
    const destination = towRequest.destination;
    const towOperatorStart = towRequest.towOperatorLocation || towRequest.liveLocation;

    // Helper function to safely parse coordinates
    const parseLocation = (location: any): Location | null => {
      if (!location) return null;
      
      const lat = location.lat ? Number(location.lat) : null;
      const lng = location.lng ? Number(location.lng) : null;
      
      if (lat && lng && !isNaN(lat) && !isNaN(lng)) {
        return { lat, lng };
      }
      return null;
    };

    // Calculate tow operator start position
    let towOperatorStartLocation: Location;
    if (towOperatorStart) {
      const parsed = parseLocation(towOperatorStart);
      if (parsed) {
        towOperatorStartLocation = parsed;
      } else {
        // Use a position near pickup if tow operator location is invalid
        const pickupLoc = parseLocation(pickup);
        towOperatorStartLocation = pickupLoc ? {
          lat: pickupLoc.lat + 0.01, // 1km north
          lng: pickupLoc.lng + 0.01, // 1km east
        } : DEFAULT_DEMO_COORDINATES.towOperatorStart;
      }
    } else {
      // Use a position near pickup if no tow operator location
      const pickupLoc = parseLocation(pickup);
      towOperatorStartLocation = pickupLoc ? {
        lat: pickupLoc.lat + 0.01, // 1km north
        lng: pickupLoc.lng + 0.01, // 1km east
      } : DEFAULT_DEMO_COORDINATES.towOperatorStart;
    }

    // Calculate pickup location
    const pickupLocation = parseLocation(pickup) || DEFAULT_DEMO_COORDINATES.pickup;
    
    // Calculate destination location
    const destinationLocation = parseLocation(destination) || DEFAULT_DEMO_COORDINATES.destination;

    return {
      towOperatorStart: towOperatorStartLocation,
      pickup: pickupLocation,
      destination: destinationLocation,
      duration: DEFAULT_DEMO_COORDINATES.duration,
    };
  }, [towRequest]);

  // Get current demo coordinates
  const currentDemoCoordinates = demoCoordinates();

  // Note: Demo works for tow requests with status 'ACCEPTED' or 'IN_PROGRESS'

  // Check if we're in demo mode (LOCAL or TESTING) and user is a tow operator
  const shouldUseDemo = useMemo(() => {
    const isTowOperator = self?.userType === 'tow-company-employee' && self?.isTowOperator;
    const isLocalOrTesting = process.env.NEXT_PUBLIC_SERVER_TYPE === 'LOCAL' || 
                            process.env.NEXT_PUBLIC_SERVER_TYPE === 'TESTING';
    
    // Check if tow request status allows demo
    const validStatuses = ['PENDING_ASSIGNMENT', 'ASSIGNED', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];
    const hasValidStatus = !towRequest || validStatuses.includes(towRequest.status);
    
    return isTowOperator && isLocalOrTesting && hasValidStatus;
  }, [self?.userType, self?.isTowOperator, towRequest?.status]);

  // Linear interpolation between two points
  const interpolateLocation = useCallback((start: Location, end: Location, progress: number): Location => {
    return {
      lat: start.lat + (end.lat - start.lat) * progress,
      lng: start.lng + (end.lng - start.lng) * progress,
    };
  }, []);

  // Emit location update using existing socket event with error handling
  const emitLocationUpdate = useCallback((location: Location) => {
    if (!socket || !towRequest?.id && !towRequest?._id || !self?._id && !self?.id) return;

    const towRequestId = towRequest.id || towRequest._id;
    const userId = self._id || self.id;

    try {
      // Use the existing socket event that's already working
      socket.emit('updateTowOperatorLocation', {
        towRequestId,
        location,
        userId,
      });

      if (process.env.NODE_ENV === 'development') {
        console.log('🚛 Demo location update emitted via existing socket:', {
          towRequestId,
          location,
          userId
        });
      }
    } catch (error) {
      console.error('Error emitting location update:', error);
    }
  }, [socket, towRequest, self]);

  // Start the demo simulation
  const startDemo = useCallback(() => {
    if (!shouldUseDemo) return;
    
    setIsDemoMode(true);
    setIsMoving(true);
    setProgress(0);
    setCurrentTowOperatorLocation(currentDemoCoordinates.towOperatorStart);
    
    // Emit initial location update using existing socket
    emitLocationUpdate(currentDemoCoordinates.towOperatorStart);
  }, [shouldUseDemo, currentDemoCoordinates.towOperatorStart, emitLocationUpdate]);

  // Stop the demo simulation
  const stopDemo = useCallback(() => {
    setIsDemoMode(false);
    setIsMoving(false);
    setProgress(0);
    setCurrentTowOperatorLocation(null);
  }, []);

  // Reset demo to start position
  const resetDemo = useCallback(() => {
    if (!shouldUseDemo) return;
    
    setProgress(0);
    setCurrentTowOperatorLocation(currentDemoCoordinates.towOperatorStart);
    setIsMoving(false);
  }, [shouldUseDemo, currentDemoCoordinates.towOperatorStart]);

  // Animation effect
  useEffect(() => {
    if (!isDemoMode || !isMoving) return;

    const startTime = performance.now();
    const duration = currentDemoCoordinates.duration;
    let lastEmitTime = 0;
    const emitInterval = 5000; // Emit location update every 5 seconds to reduce backend load

    const animate = () => {
      const elapsed = performance.now() - startTime;
      const currentProgress = Math.min(elapsed / duration, 1);
      
      setProgress(currentProgress);

      // Calculate current position along the path
      let currentLocation: Location;
      
      // First move from tow operator start to pickup
      if (currentProgress <= 0.5) {
        const pickupProgress = currentProgress * 2; // 0 to 1
        currentLocation = interpolateLocation(
          currentDemoCoordinates.towOperatorStart,
          currentDemoCoordinates.pickup,
          pickupProgress
        );
      } else {
        // Then move from pickup to destination
        const destinationProgress = (currentProgress - 0.5) * 2; // 0 to 1
        currentLocation = interpolateLocation(
          currentDemoCoordinates.pickup,
          currentDemoCoordinates.destination,
          destinationProgress
        );
      }

      setCurrentTowOperatorLocation(currentLocation);

      // Emit socket event periodically during demo using existing socket
      if (elapsed - lastEmitTime >= emitInterval) {
        emitLocationUpdate(currentLocation);
        lastEmitTime = elapsed;
      }

      if (currentProgress < 1) {
        requestAnimationFrame(animate);
      } else {
        setIsMoving(false);
        // Emit final location update
        emitLocationUpdate(currentLocation);
      }
    };

    requestAnimationFrame(animate);
  }, [isDemoMode, isMoving, interpolateLocation, currentDemoCoordinates, emitLocationUpdate]);

  return {
    isDemoMode,
    currentTowOperatorLocation,
    isMoving,
    progress,
    startDemo,
    stopDemo,
    resetDemo,
    shouldUseDemo,
    demoCoordinates: currentDemoCoordinates,
  };
}
