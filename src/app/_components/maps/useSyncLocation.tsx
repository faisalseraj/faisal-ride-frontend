import React, { useState } from 'react';
import { getUserSelf, syncLocation } from '@/app/_services/users.service';

import { useQuery } from '@tanstack/react-query';
import { useSelf } from '@/app/_hooks/useSelf';

export const useSyncLocation = () => {
  const [location, setLocation] = useState<any>({});
  const { self } = useSelf();
  React.useEffect(() => {
    if (self?.id) {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((pos) => {
          setLocation({ latitude: String(pos.coords.latitude), longitude: String(pos.coords.longitude) });
        });
      }
    }
  }, [self]);

  const { isLoading, isFetching, isSuccess, isError, data, error, refetch, isRefetching } = useQuery({
    queryKey: ['sync location', location],
    queryFn: async () => await syncLocation({ manualPosition: location }),

    staleTime: Infinity,
    enabled: !!self?.id && !!location.latitude && !!location.longitude,
  });
};
