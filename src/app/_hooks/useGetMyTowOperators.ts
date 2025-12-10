import { ILocation } from '../_services/tow-requests.service';
import React from 'react';
import { getCookie } from 'cookies-next/client';
import { getMyTowCompanyEmployee } from '@/app/_services/users.service';
import { pick } from 'lodash';
import { resolveAddress } from '../_components/maps/ClickLocationModule';
import { useQuery } from '@tanstack/react-query';

export const useGetMyTowOperators = (pickupLocation?: google.maps.LatLngLiteral) => {
  const { isLoading, isFetching, data, error, refetch, isRefetching } = useQuery({
    queryKey: ['get my tow company employees'],
    queryFn: async () => await getMyTowCompanyEmployee(),
    staleTime: Infinity,
    
  });

  /**
   * Utility: calculate miles between pickup and a destination
   */
  const getMiles = (destination: google.maps.LatLngLiteral, onAddressResolved: any): Promise<number> => {
    return new Promise((resolve, reject) => {
      if (!pickupLocation) return reject(new Error('Pickup location not set'));
      const service = new google.maps.DirectionsService();
      service.route(
        {
          origin: pickupLocation as any,
          destination,
          travelMode: google.maps.TravelMode.DRIVING,
        },
        (res, status) => {
          if (status === 'OK' && res?.routes[0]?.legs?.[0]) {
            const leg = res.routes[0].legs[0];
            const miles = (leg.distance?.value ?? 0) / 1609.344; // meters → miles
            resolveAddress(destination, 'destination', (type, data) => onAddressResolved(type, data, miles));

            resolve(miles);
          } else {
            reject(new Error(`Directions request failed due to ${status}`));
          }
        }
      );
    });
  };

  const [locations, setLocations] = React.useState<any[]>([]);

  React.useEffect(() => {
    if (!data?.results || !pickupLocation) return;

    const fetchWithMiles = async () => {
      const results: any[] = [];

      for (const { manualPosition, fullName, ...rest } of data.results) {
        if (!manualPosition?.latitude || !manualPosition?.longitude) continue;

        const position = {
          lat: Number(manualPosition.latitude),
          lng: Number(manualPosition.longitude),
        };

        // let miles = null;
        // try {
        //   miles = await getMiles(position as any);
        // } catch (err) {
        //   console.log('Error calculating miles:', err);
        // }

        results.push({
          position,
          label: fullName?.[0],
          // miles,
          fullName,
          ...rest,
        });
      }

      // ✅ prevent infinite rerenders by comparing
      setLocations((prev) => {
        const sameLength = prev.length === results.length;
        const sameData = sameLength && prev.every((p, i) => p._id === results[i]._id && p.miles === results[i].miles);
        return sameData ? prev : results;
      });
    };

    fetchWithMiles();
  }, [data?.results, pickupLocation]); // ✅ depend only on actual data

  return {
    towOperatorsLoading: isLoading || isRefetching,
    towOperatorsFetching: isFetching,
    towOperatorsOnlyLoading: isLoading,
    towOperators: data,
    refetch,
    towOperatorsError: error,
    getMiles,
    locations, // ✅ now includes miles
  };
};
