'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { Box } from '@chakra-ui/react';
import { addLicensesToApartmentComplex } from '@/app/_services/apartmentComplex.service';
import dynamic from 'next/dynamic';
import { toaster } from '@/components/ui/toaster';
import { useState } from 'react';

// Dynamic imports for better performance
const DialogComponent = dynamic(() => import('@/components/Modal/DialogComponent'), {
  loading: () => (
    <Box h="400px" w="600px" bg="gray.100" borderRadius="md" />
  ),
  ssr: false
});

const MainFooter = dynamic(() => import('@/components/Modal/DialogComponent').then(mod => ({ default: mod.MainFooter })), {
  loading: () => (
    <Box h="60px" w="600px" bg="gray.50" borderRadius="md" />
  ),
  ssr: false
});

const ButtonComponent = dynamic(() => import('@/components/Buttons/Button'), {
  loading: () => (
    <Box h="40px" w="200px" bg="gray.200" borderRadius="md" />
  ),
  ssr: false
});

const LicenseFormHandler = dynamic(() => import('../Forms/NewLicensePlateNumberFormHandler').then(mod => ({ default: mod.LicenseFormHandler })), {
  loading: () => (
    <Box h="300px" w="600px" bg="gray.100" borderRadius="md" />
  ),
  ssr: false
});

export const AddNewlicense = ({ afterSubmit,halfWidth, setActiveApartment, activeApartment }: any) => {
  const [formData, setFormData] = useState<any>({ apartmentComplexId: activeApartment?._id, licensePlates: [] });

  const [errorField, setErrorField] = useState<any>('');
  const queryClient = useQueryClient();

  const onSubmit = async () => {
    handleAddlicense();
  };

  const { mutate: handleAddlicense, isPending } = useMutation({
    mutationFn: async () => {
      if (!activeApartment) {
        throw Error('Apartment complex id is required');
      }

      if (formData?.licensePlates?.length === 0) {
        throw Error('Atleast 1 License plate number is required');
      }
      return await addLicensesToApartmentComplex(formData);
      return 'added successfully'; // Simulating successful response
    },
    onSuccess: () => {
      if (afterSubmit) {
        afterSubmit();
      }
      toaster.create({
        title: 'Success',
        description: 'license plate number has been added successfully : ',
        type: 'success',
        duration: 10000,
      });

      queryClient.invalidateQueries({
        predicate: ({ queryKey }) => {
          return queryKey[1] === 'users' || queryKey[0] === 'Apartment complexes';
        },
      });
    },
    onError: (error) => {
      toaster.create({
        title: 'Error',
        description: '' + error,
        type: 'error',
        duration: 10000,
      });
      console.error('Failed to add Cos');
    },
  });

  return (
    <DialogComponent
      size="xl"
      isOpen={true}
      onOpenChange={() => {
        if (isPending) return;

        setActiveApartment({});
      }}
      title="Add new license Plate Number/s"
    >
      <LicenseFormHandler
        //  key={time}
        formData={formData}
        halfWidth
        setFormData={setFormData}
        errorField={errorField}
        setErrorField={setErrorField}
      />

      <MainFooter>
        <ButtonComponent
          className="gradient-btn"
          bg="blue.500 !important"
          onClick={onSubmit}
          isLoading={isPending}
          disabled={formData?.licensePlates?.length === 0}
        >
          Add New license
        </ButtonComponent>
      </MainFooter>
    </DialogComponent>
  );
};
