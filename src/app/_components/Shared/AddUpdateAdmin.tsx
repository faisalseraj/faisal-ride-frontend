'use client';

import * as yup from 'yup';

import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { FormProvider, useForm } from 'react-hook-form';
import { createAdmin, updateUser } from '@/app/_services/users.service';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { AdminAdditionForm } from '../Forms/AdminAddition';
import ButtonComponent from '@/components/Buttons/Button';
import { pick } from 'lodash';
import { toaster } from '@/components/ui/toaster';
import { yupResolver } from '@hookform/resolvers/yup';

const schema = yup.object({
  email: yup.string(),
  phoneNumber: yup.string(),
  firstName: yup.string().required('First Name is required'),
  lastName: yup.string().required('Last Name is required'),
});
interface AddUserProps {
  afterSubmit: (data: any) => void;

  user?: any;
}
const useAdminFormHelper = (props: AddUserProps) => {
  const { afterSubmit, user } = props;

  const onSubmit = async () => {
    handleCompany();
  };
  const queryClient = useQueryClient();
  const { mutate: handleCompany, isPending } = useMutation({
    mutationFn: async () => {
      const formData = form.getValues();

      return user
        ? await updateUser(user?._id, pick(formData, 'firstName', 'lastName', 'phoneNumber', 'email'))
        : await createAdmin(pick(formData, 'firstName', 'lastName', 'phoneNumber', 'email'));
    },
    onSuccess: () => {
      toaster.create({
        title: 'Success',
        description: user ? 'Admin has been updated successfully' : 'Admin has been added successfully',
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
    resolver: yupResolver(schema),
    defaultValues: {
      firstName: user ? user.firstName : '',
      lastName: user ? user.lastName : '',
      email: user ? user.email : '',
      phoneNumber: user ? user.phoneNumber : '',
    },
  });

  return { form, handleCompany, isPending, onSubmit };
};
export const AddUpdateAdmin = (props: AddUserProps) => {
  const { afterSubmit, user } = props;
  const { form, handleCompany, isPending, onSubmit } = useAdminFormHelper({
    afterSubmit,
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
      title={`${user ? 'Update' : 'Add'} Admin`}
    >
      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <AdminAdditionForm />
        </form>
      </FormProvider>

      <MainFooter>
        <ButtonComponent
          className="gradient-btn"
          bg="blue.500 !important"
          onClick={onSubmit}
          // onClick={form.handleSubmit(onSubmit)}

          isLoading={isPending}
        >
          {user ? 'Update' : 'Add New'}
        </ButtonComponent>
      </MainFooter>
    </DialogComponent>
  );
};
