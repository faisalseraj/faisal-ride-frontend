import { queryApartmentComplexes } from '../_services/apartmentComplex.service';
import { useQuery } from '@tanstack/react-query';
import { useSelf } from './useSelf';

export const useQueryApartmentComplexes = (page: number, limit: number, search?: string, filters?:any) => {
  const { self } = useSelf();
  return useQuery({
    queryKey: ['Query Apartment complexes', 'users', page, limit, search, filters],
    enabled(query) {
      if (self?._id || self?.id) {
        return true;
      }
      return false;
    },
    queryFn: async () => {
      return await queryApartmentComplexes(page, limit, search, filters);
    },
  });
};
