import { listApartment, listApartmentComplexes } from '../_services/apartmentComplex.service';

import { useQuery } from '@tanstack/react-query';
import { useSelf } from './useSelf';

export const useListApartmentComplexes = () => {
  const { self } = useSelf();
  return useQuery({
    queryKey: ['Apartment complexes', 'users'],
    enabled(query) {
      if (self?._id || self?.id) {
        return true;
      }
      return false;
    },
    queryFn: async () => {
      return await listApartmentComplexes();
    },
  });
};

export const useListApartments = (search:string) => {
  const { self } = useSelf();
  return useQuery({
    queryKey: ['Apartments', 'users'],
    enabled(query) {
      if (self?._id || self?.id) {
        return true;
      }
      return false;
    },
    queryFn: async () => {
      const data = await listApartment(self?.apartmentComplex as any);
      return {...data, _id: data?.id}
    },
  });
};
