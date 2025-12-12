'use client';

import * as yup from 'yup';

import { FormProvider, useForm } from 'react-hook-form';
import { Fragment, useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ProfileUpdate } from '../Forms/ProfileUpdate';
import { pick } from 'lodash';
import { toaster } from '@/components/ui/toaster';
import { updateProfile } from '@/app/_services/users.service';
import { useSelf } from '@/app/_hooks/useSelf';
import { yupResolver } from '@hookform/resolvers/yup';

const schema = yup.object({
  phoneNumber: yup.string(),
  email: yup.string().required('Email is required'),
  company: yup.object({
    businessPhoneNumber: yup.string(),
    businessEmail: yup.string(),
  }),
  firstName: yup.string().required('First Name is required'),
  lastName: yup.string().required('Last Name is required'),
  driverBadgeNumber: yup.string(),
  
});
interface AddUserProps {
  afterSubmit?: (data: any) => void;
  user?: any;
}
const useUserFormHelper = (props: AddUserProps) => {
  const { afterSubmit, user } = props;
  const [time, setTime] = useState(new Date().toISOString());
  const onSubmit = async () => {
    handleUpdatedProfile();
  };
  const queryClient = useQueryClient();
  const { mutate: handleUpdatedProfile, isPending } = useMutation({
    mutationFn: async () => {
      const formData = form.getValues();
      return updateProfile(formData);
    },
    onSuccess: () => {
      toaster.create({
        title: 'Success',
        description: 'Your Profile has been updated successfully',
        type: 'success',
        duration: 10000,
      });
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) => {
          return queryKey[1] === 'users' || queryKey[0] === 'self';
        },
      });

      if (afterSubmit) {
        setTimeout(() => {
          afterSubmit({});
        }, 300);
      }
    },
    onError: (error) => {
      toaster.create({
        title: 'Error',
        description: '' + error,
        type: 'error',
        duration: 10000,
      });
      console.error('Failed to add or update user');
    },
  });

  const form = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phoneNumber: user?.phoneNumber || '',
      email: user?.email || '',
      company: pick(user?.company, 'businessEmail', 'businessEmail'),
      driverBadgeNumber: user?.driverBadgeNumber

    },
  });
  useEffect(() => {
    if (user) {
      setTime(new Date().toISOString());
      form.reset(
        {
          firstName: user.firstName,
          lastName: user.lastName,
          phoneNumber: user.phoneNumber,
          email: user.email,
          company: pick(user?.company, 'businessEmail', 'businessPhoneNumber'),
          driverBadgeNumber: user?.driverBadgeNumber
        },
        { keepTouched: true }
      );
    }
  }, [form, user]);

  return { form, isPending, onSubmit, time };
};
export const UpdateProfile = () => {
  const { self: user, selfLoading } = useSelf();

  const afterSubmit = () => {};

  const { form, isPending, onSubmit, time } = useUserFormHelper({
    afterSubmit,
    user,
  });

  return (
    <Fragment>
      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <ProfileUpdate isPending={isPending} key={time} />
        </form>
      </FormProvider>
    </Fragment>
  );
};
