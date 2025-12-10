'use client';

import * as yup from 'yup';

import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { FormProvider, useForm } from 'react-hook-form';
import { createApartmentComplex, updateApartmentComplex } from '@/app/_services/apartmentComplex.service';
import { omit, pick } from 'lodash';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ApartmentComplexForm } from '../Forms/NewApartmentComplex';
import ButtonComponent from '@/components/Buttons/Button';
import { toaster } from '@/components/ui/toaster';
import { yupResolver } from '@hookform/resolvers/yup';

const schema = yup.object({
  apartmentComplexName: yup.string().required('Apartment Complex Name is required'),
  totalParkingSpaces: yup.number().required('Total Parking Spaces are required'),
  userId: yup.string().required('User Id is required'),
  location: yup.object().shape({
    lat: yup.string().required('Latitude is required'),
    lng: yup.string().required('Longitude is required'),
  }),
  allowApartments: yup.mixed().oneOf(['on', 'off']),

  licensePlateLimitPerRenter: yup.number().when('allowApartments', {
    is: 'on',
    then: (schema) => schema.required('License Plate Limit is required').min(1, 'Must be at least 1'),
    otherwise: (schema) => schema.notRequired(),
  }),

  maxApartments: yup.number().when('allowApartments', {
    is: 'on',
    then: (schema) => schema.required('Maximum number of apartments must be provided').min(1, 'Must be at least 1'),
    otherwise: (schema) => schema.notRequired(),
  }),

  renewalContractTime: yup.string().when('allowApartments', {
    is: 'on',
    then: (schema) => schema.required('Renewal Contract Time is required'),
    otherwise: (schema) => schema.notRequired(),
  }),

  // apartments: yup.array().when('allowApartments', {
  //   is: 'on',
  //   then: (schema) =>
  //     schema.min(1, 'At least one apartment is required').of(
  //       yup.object({
  //         apartmentNumber: yup
  //           .string()
  //           .typeError('Apartment Number must be a number')
  //           .required('Apartment Number is required'),
  //         _id: yup.string(),
  //         // licensePlates: yup.array().of(
  //         //   yup.object({
  //         //     plate: yup.string(),
  //         //     stateShort: yup.string(),
  //         //   })
  //         // ),
  //         // renter: yup.string().nullable(),
  //       })
  //     ),
  //   otherwise: (schema) => schema.notRequired(),
  // }),

  apartments: yup.array().when('allowApartments', {
    is: 'on',
    then: (schema) =>
      schema
        .of(
          yup.object({
            apartmentNumber: yup.string().required('Apartment Number is required'),
            _id: yup.string(),
          })
        )
        .test('exactly-maxApartments', function (value) {
          const { maxApartments } = this.parent;
          const required = typeof maxApartments === 'number' ? maxApartments : 1;
          const actual = Array.isArray(value) ? value.length : 0;

          if (actual !== required) {
            return this.createError({
              message: `Exactly ${required} apartment(s) required, but got ${actual}`,
            });
          }

          return true;
        }),
    otherwise: (schema) => schema.notRequired(),
  }),
});

export const AddUpdateApartmentComplex = ({ afterSubmit, userId, complex }: any) => {
  const onSubmit = async () => {
    handleCompany();
  };
  const queryClient = useQueryClient();
  const { mutate: handleCompany, isPending } = useMutation({
    mutationFn: async () => {
      const formData = form.getValues();
      let payload = {
        ...pick(formData, 'apartmentComplexName', 'totalParkingSpaces', 'location', 'userId'),
      };
      if (formData.allowApartments === 'on') {
        const apartments = formData?.apartments?.map((apartment: any) => {
          return {
            ...pick(apartment, 'apartmentNumber', '_id'),
            // licensePlates: apartment?.licensePlates
            //   ?.filter((plate: any) => {
            //     return plate?.plate !== '';
            //   })
            //   .map((it: any) => ({ plate: it.plate, stateShort: it.stateShort })),
          };
        });
        payload = {
          ...payload,
          ...pick(formData, 'allowApartments', 'licensePlateLimitPerRenter', 'renewalContractTime', 'maxApartments'),
          apartments,
        } as any;
      }
      if (complex) {
        return await updateApartmentComplex(complex._id, omit(payload, 'userId'));
      }

      return await createApartmentComplex(payload);
    },
    onSuccess: () => {
      toaster.create({
        title: 'Success',
        description: complex ? 'Apartment Complex updated successfully: ' : 'New Company added successfully: ',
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
    defaultValues: complex
      ? {
          apartmentComplexName: complex.apartmentComplexName,
          location: complex.location,
          totalParkingSpaces: complex.totalParkingSpaces,
          maxApartments: complex.maxApartments,
          userId,
          allowApartments: complex.allowApartments,
          apartments: complex?.apartments,
          licensePlateLimitPerRenter: complex.licensePlateLimitPerRenter,
          renewalContractTime: complex.renewalContractTime,
        }
      : {
          apartmentComplexName: '',
          location: { lat: '', lng: '' },
          totalParkingSpaces: 0,
          userId,
          allowApartments: 'off',
          licensePlateLimitPerRenter: 0,
          renewalContractTime: '',
          maxApartments: 0,
          apartments: [
            {
              apartmentNumber: '',
            },
          ],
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
      title={complex ? 'Update Apartment Complex' : 'Add new Apartment Complex'}
    >
      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <ApartmentComplexForm />
        </form>
      </FormProvider>

      <MainFooter>
        <ButtonComponent
          className="gradient-btn"
          bg="blue.500 !important"
          onClick={form.handleSubmit(onSubmit)}
          isLoading={isPending}
        >
          Submit
        </ButtonComponent>
      </MainFooter>
    </DialogComponent>
  );
};
