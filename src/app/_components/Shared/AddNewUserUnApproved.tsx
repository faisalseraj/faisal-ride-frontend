'use client';

import * as yup from 'yup';

import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { FormProvider, useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import ButtonComponent from '@/components/Buttons/Button';
import { IUserType } from '@/app/_types';
import { UserAdditionForm } from '../Forms/UserAddition';
import { createNewUser } from '@/app/_services/new-user.service';
import { pick } from 'lodash';
import { toaster } from '@/components/ui/toaster';
import { yupResolver } from '@hookform/resolvers/yup';

export const newUserSchema = yup.object({
  email: yup.string(),
  phoneNumber: yup.string(),

  firstName: yup.string().required('First Name is required'),
  lastName: yup.string().required('Last Name is required'),
  userType: yup.string().required('User Type is required'),
}).test('email-or-phone', 'Either email or phone number is required', function(value) {
  const { email, phoneNumber } = value;
  if (!email && !phoneNumber) {
    return this.createError({
      message: 'Either email or phone number is required',
    });
  }
  return true;
});
interface AddUserProps {
  afterSubmit: (data: any) => void;
  userType: IUserType;
  user?: any;
}
const useUserFormHelper = (props: AddUserProps) => {
  const { afterSubmit, user } = props;
  let { userType } = props;
  const onSubmit = async () => {
    handleCompany();
  };
  const queryClient = useQueryClient();
  const { mutate: handleCompany, isPending } = useMutation({
    mutationFn: async () => {
      const formData = form.getValues();

      return await createNewUser({
        ...pick(formData, 'firstName', 'lastName', 'email', 'phoneNumber', 'companyName'),
        userType,
      });
    },
    onSuccess: () => {
      toaster.create({
        title: 'Success',
        description: 'New User has been added successfully, wait for approval',
        type: 'success',
        duration: 10000,
      });
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) => {
          return queryKey[1] === 'users' || queryKey[1] === 'new users';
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
        description: error?.message,
        type: 'error',
        duration: 10000,
      });
      console.error('Failed to add or update user');
    },
  });

  const form = useForm({
    resolver: yupResolver(newUserSchema),
    defaultValues: {
      userType,
      firstName: user ? user.firstName : '',
      lastName: user ? user.lastName : '',
      email: user ? user.email : '',
      phoneNumber: user ? user.phoneNumber : '',
    },
  });

  return { form, handleCompany, isPending, onSubmit };
};
export const AddNewUser = (props: AddUserProps) => {
  const { afterSubmit, userType, user, ...rest } = props;

  const { form, handleCompany, isPending, onSubmit } = useUserFormHelper({
    afterSubmit,
    userType,
    user,
  });

  return (
    <DialogComponent
      size="xl"
      isOpen={true}
      onOpenChange={() => {
        if (isPending) return;

        afterSubmit({});
      }}
      title={`${'Add New User'}`}
    >
      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <UserAdditionForm userType={userType} user={user} key={JSON.stringify(form.watch('time' as any))} />
        </form>
      </FormProvider>

      <MainFooter>
        <ButtonComponent
          className="gradient-btn"
          bg="blue.500 !important"
          onClick={onSubmit}
          disabled={!form.formState.isDirty}
          // onClick={form.handleSubmit(onSubmit)}

          isLoading={isPending}
        >
          Submit
        </ButtonComponent>
      </MainFooter>
    </DialogComponent>
  );
};
