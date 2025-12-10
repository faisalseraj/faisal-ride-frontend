'use client';

import { IApartmentComplex, listApartmentComplexes } from '@/app/_services/apartmentComplex.service';
import { useEffect, useState } from 'react';

import { Box } from '@chakra-ui/react';
import dynamic from 'next/dynamic';

// Dynamic imports for better performance
const SelectAsync = dynamic(() => import('@/components/Inputs/SelectInput').then(mod => ({ default: mod.SelectAsync })), {
  loading: () => (
    <Box h="40px" w="300px" bg="gray.100" borderRadius="md" />
  ),
  ssr: false
});

const SelectApartmentComplex = ({ onChange, label }: any) => {
  const [apartmentComplexes, setApartmentComplexes] = useState<IApartmentComplex[]>([]);

  useEffect(() => {
    const fetchApartmentComplexes = async () => {
      const apartmentComplexes = await listApartmentComplexes();
      setApartmentComplexes(apartmentComplexes?.results || ([] as any));
      if (apartmentComplexes?.results.length === 1) {
        const apartmentComplex = apartmentComplexes.results?.[0];
        onChange({
          value: apartmentComplex?.id,
          _id: apartmentComplex?.id,
          label: apartmentComplex?.apartmentComplexName,
          ...apartmentComplex,
        });
      }
    };
    fetchApartmentComplexes();
  }, []);

  const promiseOptions = async (search: string) => {
    const filter = search
      ? apartmentComplexes?.filter(
          (apartmentComplex) =>
            apartmentComplex?.apartmentComplexName?.toLowerCase().includes(search?.toLowerCase()) ||
            apartmentComplex?.licensePlates?.some((license) => license?.plate?.toLowerCase().includes(search?.toLowerCase()))
        )
      : apartmentComplexes;
    return filter?.map((apartmentComplex) => ({
      value: apartmentComplex?.id,
      _id: apartmentComplex?.id,
      label: apartmentComplex?.apartmentComplexName,
      ...apartmentComplex,
    }));
  };

  return <SelectAsync key={JSON.stringify(apartmentComplexes)} options={promiseOptions} onChange={onChange} label={label} />;
};

export default SelectApartmentComplex;
