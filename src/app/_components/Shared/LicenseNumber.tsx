'use client';

import { Box, Card, Heading, Stack } from '@chakra-ui/react';
import { Fragment, use, useMemo, useState } from 'react';

import dynamic from 'next/dynamic';
import { useListApartmentComplexes } from '@/app/_hooks/useApartmentComplexes';
import { useQuery } from '@tanstack/react-query';
import { useSelf } from '@/app/_hooks/useSelf';

// Dynamic imports for better performance
const AddNewlicense = dynamic(() => import('./AddNewLicense').then(mod => ({ default: mod.AddNewlicense })), {
  loading: () => (
    <Box h="400px" w="600px" bg="gray.100" borderRadius="md" />
  ),
  ssr: false
});

const ApartmentsTable = dynamic(() => import('./ApartmentsTable').then(mod => ({ default: mod.ApartmentsTable })), {
  loading: () => (
    <Box h="300px" w="800px" bg="gray.100" borderRadius="md" />
  ),
  ssr: false
});

const ButtonComponent = dynamic(() => import('@/components/Buttons/Button'), {
  loading: () => (
    <Box h="40px" w="200px" bg="gray.200" borderRadius="md" />
  ),
  ssr: false
});

const LicensesView = dynamic(() => import('../Forms/NewLicensePlateNumberFormHandler').then(mod => ({ default: mod.LicensesView })), {
  loading: () => (
    <Box h="200px" w="600px" bg="gray.100" borderRadius="md" />
  ),
  ssr: false
});

const SelectApartmentComplex = dynamic(() => import('./ApartmentComplexSelect'), {
  loading: () => (
    <Box h="40px" w="300px" bg="gray.100" borderRadius="md" />
  ),
  ssr: false
});

export function LicenseTable({ handleSelectApartment }: any) {
  const [time, setTime] = useState(new Date().toISOString());
  const [isOpen, setIsOpen] = useState(false);
  const { self } = useSelf();
  const { data } = useListApartmentComplexes();
  const [active, setActiveApartment] = useState<any>();

  const afterSubmit = () => {
    // refetch();
    setTime(new Date().toISOString());
    setIsOpen(false);
  };
  const handleSelectApartmentInternal = (event: any) => {
    setActiveApartment(event);
    handleSelectApartment && handleSelectApartment(event.value);
  };
  const activeApartment = useMemo(() => {
    const foundApartment = data?.results?.find((apartment: any) => apartment?.id === active?._id);
    return { ...foundApartment, _id: active?._id };
  }, [active, data]);
  return (
    <Fragment>
      {isOpen ? (
        <AddNewlicense
          afterSubmit={afterSubmit}
          setActiveApartment={() => {
            setIsOpen(false);
          }}
          activeApartment={activeApartment}
        />
      ) : null}
      {self?.userType === 'apartment-complex-employee' || self?.userType === 'apartment-complex-manager' ? null : (
        <Box
          mb={4}
          // as={Card.Root}
          // bg="white"
          color={'black'}
          p={4}
          // borderRadius="md"
          // shadow="sm"
        >
          <Box mb={4} display="flex" justifyContent="space-between" alignItems="center">
            <Stack gap={2} w={'300px'}>
              <SelectApartmentComplex
                key={time}
                onChange={handleSelectApartmentInternal}
                changedProp={time}
                activeApartment={active}
              />

              {/* {self?.userType.includes('tow-company') ? null : (
                <Heading fontSize="md">
                  Allowed License Plate Numbers for Apartment of <b>{activeApartment?.apartmentComplexName}</b>
                </Heading>
              )} */}
            </Stack>
            {/* {self?.userType === 'apartment-complex-owner' || self?.userType === 'admin' ? (
              <ButtonComponent className="gradient-btn" disabled={!activeApartment?._id} onClick={() => setIsOpen(true)}>
                Add New license plates
              </ButtonComponent>
            ) : null} */}
          </Box>
          {self?.userType.includes('tow-company') ? null : (
            <LicensesView
              licenses={activeApartment?.licensePlates || []}
              colorPalette="green"
              apartmentComplexId={activeApartment?._id}
            />
          )}
        </Box>
      )}
      {/* 
      {activeApartment.allowApartments === 'on' && !self?.userType.includes('tow-company') && (
        <ApartmentsTable
          data={activeApartment?.apartments}
          apartmentComplex={activeApartment}
          userDetails={activeApartment}
        />
      )} */}
    </Fragment>
  );
}
