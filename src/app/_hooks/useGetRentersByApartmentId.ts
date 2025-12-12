import { getRentersByApartmentId, queryApartmentComplexes } from '../_services/apartmentComplex.service';

import { get } from 'lodash';
import { useQuery } from '@tanstack/react-query';
import { useSelf } from './useSelf';

export const useGetRentersByApartmentId = (apartmentId: string) => {
  
  const { self } = useSelf();
  return useQuery({
    queryKey: ['Query Apartment complexes renters', 'users',  apartmentId],
    enabled(query) {
      if ((self?._id || self?.id) && apartmentId ) {
        return true;
      }
      return false;
    },
    queryFn: async () => {
      return await getRentersByApartmentId(apartmentId);
    },
    
  });
};
