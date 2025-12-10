'use client';

import * as yup from 'yup';

import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { FormProvider, useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import ButtonComponent from '@/components/Buttons/Button';
import { SingleApartment } from '../Forms/AparmentsFormHandler';
import { createNewApartment } from '@/app/_services/apartmentComplex.service';
import { pick } from 'lodash';
import { toaster } from '@/components/ui/toaster';
import { yupResolver } from '@hookform/resolvers/yup';

const schema = yup.object({
  userId: yup.string().required('User Id is required'),

  // apartments: yup.array().of(
  // yup.object().shape({
  apartmentNumber: yup.string().typeError('Apartment Number must be a string').required('Apartment Number is required'),
  // licensePlates: yup.array().of(
  //   yup.object().shape({
  //     plate: yup.string().required('License Plate is required'),
  //     stateShort: yup.string().required('State is required'),
  //   })
  // ),
  // })
  // ),
});

export const AddUpdateApartment = ({ afterSubmit, userId, apartment, apartmentComplex }: any) => {
  const onSubmit = async () => {
    handleCompany();
  };
  const queryClient = useQueryClient();
  const { mutate: handleCompany, isPending } = useMutation({
    mutationFn: async () => {
      const formData = form.getValues();
      // if (formData.al)

      const payload = {
        ...pick(
          formData,
          'apartmentNumber',
          // 'licensePlates',
          'userId',
          'maxOccupantsAllowed',
          'maxRentersAllowed'

        ),
        ...(apartment?._id ? { _id: apartment._id } : {}),
        ...(apartment?.id ? { _id: apartment.id } : {}),
      } as any;

      return await createNewApartment(apartmentComplex._id, payload);
    },
    onSuccess: () => {
      toaster.create({
        title: 'Success',
        description: apartment ? 'Apartment updated successfully: ' : 'New Apartment added successfully: ',
        type: 'success',
        duration: 10000,
      });
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) => {
          return queryKey[1] === 'users';
        },
      });

      if (afterSubmit) {
        setTimeout(() => {
          afterSubmit();
        }, 300);
      }
    },
    onError: (error) => {
      toaster.create({
        title: 'Error',
        description: error?.message,
        type: 'error',
        duration: 10000,
      });
      console.error('Failed to add Cos');
    },
  });
  const form = useForm({
    resolver: yupResolver(schema),
    defaultValues:
      apartment?.id || apartment?._id
        ? {
            ...apartment,
            licensePlateLimitPerRenter: apartmentComplex.licensePlateLimitPerRenter,
            maxRentersAllowed: apartment.maxRentersAllowed,
            licensePlates: apartment.licensePlates,
            userId,
          }
        : {
            apartmentNumber: '',
            ...apartmentComplex,

            licensePlates: [
              {
                plate: '',
                stateShort: '',
              },
            ],
            // renter: '',

            userId,
          },
  });
  return (
    <DialogComponent
      size="xl"
      isOpen={true}
      onOpenChange={() => {
        if (isPending) return;

        afterSubmit({});
      }}
      title={apartment ? 'Update Apartment' : 'Add new Apartment'}
    >
      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <SingleApartment />
        </form>
      </FormProvider>

      <MainFooter>
        <ButtonComponent
          className="gradient-btn"
          bg="blue.500 !important"
          onClick={form.handleSubmit(onSubmit)}
          isLoading={isPending}
        >
          {apartment ? 'Update' : 'Add'} Apartment
        </ButtonComponent>
      </MainFooter>
    </DialogComponent>
  );
};
