'use client';

import * as yup from 'yup';

import { Fragment, useEffect } from 'react';
import { bookParkingSpace, getParkingById } from '@/app/_services/book-parking.service';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';

import { BookParkingForm } from '../Forms/BookParking';
import ButtonComponent from '@/components/Buttons/Button';
import { FormProvider } from 'react-hook-form';
import { format } from 'date-fns';
import { pick } from 'lodash';
import { toaster } from '@/components/ui/toaster';
import { useForm } from 'react-hook-form';
import { useSelf } from '@/app/_hooks/useSelf';
import { yupResolver } from '@hookform/resolvers/yup';

interface AddBookingProps {
  afterSubmit: (data: any) => void;
}

const schema = yup.object({
  parkingProviderId: yup.string().required(),
  bookedById: yup.string().required(),
  parkingStartTime: yup.string(),
  parkingEndTime: yup.string(),
  licensePlate: yup.string(),
  parkingTime: yup.number(),
  isOcrScanner: yup.boolean().required(),
  unit: yup.string(),
  payableCharges: yup.number(),
});

export const useUserFormHelper = (props: AddBookingProps) => {
  const { afterSubmit } = props;
  const queryClient = useQueryClient();
  const router = useRouter();
  const params = useParams();
  const id = params['parkingId'];
  const { data, isLoading } = useQuery({
    queryKey: ['parking by id', id],
    queryFn: async () => {
      const data = await getParkingById(id as string);

      return data; // Simulating API response
    },
    enabled: typeof id === 'string',
  });
  const form = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      parkingProviderId: '',
      bookedById: '',
      parkingStartTime: '',
      parkingEndTime: '',
      licensePlate: '',
      parkingTime: 1,
      isOcrScanner: false,
      payableCharges: 0,
      unit: '',
    },
  });

  const { parkingTime } = form.watch();
  useEffect(() => {
    if (data?._id) {
      const startTime = new Date();
      const endTime = new Date(startTime.getTime() + (parkingTime || 1) * 60 * 60 * 1000);
      const charges = (data?.parkingDetails?.charges || 0) * (parkingTime || 0);

      form.setValue('parkingStartTime', format(startTime, 'PP • p'));
      form.setValue('parkingEndTime', format(endTime, 'PP • p'));
      form.setValue('payableCharges', charges);
      form.setValue('unit', data?.parkingDetails?.unit || '');
    }
  }, [parkingTime, data]);

  const { mutate: handleCompany, isPending } = useMutation({
    mutationFn: async () => {
      const formData = form.getValues();

      return await bookParkingSpace({
        ...pick(formData, 'licensePlate', 'parkingTime', 'state', 'isOcrScanner'),
        parkingProviderId: id,
      });
    },
    onSuccess: (data) => {
      toaster.create({
        title: 'Success',
        description: 'Parking space has been successfully booked',
        type: 'success',
        duration: 10000,
      });

      queryClient.invalidateQueries({
        predicate: ({ queryKey }) => queryKey[1] === 'users',
      });
      if (data?.bookParking?.id) {
        router.push(`/my-bookings?bookingId=${data?.bookParking?.id}&type=preview`);
      }
      setTimeout(() => afterSubmit({}), 300);
    },
    onError: (error) => {
      toaster.create({
        title: 'Error',
        description: error?.message,
        type: 'error',
        duration: 10000,
      });
      console.error('Failed to add or update user');
    },
  });

  const onSubmit = () => handleCompany();

  return { form, handleCompany, isPending, onSubmit, parkingData: data };
};

export const BookParkingSpace = (props: AddBookingProps) => {
  const { afterSubmit, ...rest } = props;
  const { form, isPending, onSubmit, parkingData } = useUserFormHelper(props);

  return (
    <Fragment>
      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <BookParkingForm data={parkingData} />
        </form>
      </FormProvider>
      <ButtonComponent
        className="gradient-btn"
        bg="blue.500 !important"
        onClick={onSubmit}
        disabled={!form.formState.isDirty || !form.watch('licensePlate')}
        isLoading={isPending}
      >
        Submit
      </ButtonComponent>
    </Fragment>
  );
};
