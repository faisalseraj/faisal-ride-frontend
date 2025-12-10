'use client';

import * as yup from 'yup';

import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { omit, pick } from 'lodash';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import ButtonComponent from '@/components/Buttons/Button';
import { FormProvider } from 'react-hook-form';
import { IUserType } from '@/app/_types';
import { RentersView } from './RentersAddition';
import { UserAdditionForm } from '../Forms/UserAddition';
import { createUser } from '@/app/_services/company.service';
import { toaster } from '@/components/ui/toaster';
import { updateUser } from '@/app/_services/users.service';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

interface AddUserProps {
  afterSubmit: (data: any) => void;
  userType?: IUserType;
  apartmentComplex?: string;
  towCompanyId?: string;
  user?: any;
  apartmentId?: string;
  dontAttach?: boolean;
  excludeIds?: string[];
}
const schema = yup.object({
  companyName: yup.string(),
  email: yup.string().required('Email is required'),
  phoneNumber: yup.string(),
  firstName: yup.string().required('First Name is required'),
  lastName: yup.string().required('Last Name is required'),
  userType: yup.string().required('User Type is required'),
  apartmentComplex: yup.string(),
  driverBadgeNumber: yup.string(),

  isTowOperator: yup.string(),
  isPaidParkingSpaceProvider: yup.string(),
  parkingDetails: yup.object().when('isPaidParkingSpaceProvider', {
    is: 'on',
    then: (schema) =>
      schema.shape({
        charges: yup.number().required('Charges are required'),
        unit: yup.string().required('Unit is required'),
      }),
    otherwise: (schema) => schema.notRequired(),
  }),
  passkey: yup.string().matches(/^\d{4}$/, 'Passkey must be exactly 4 digits').optional(),
});

export const useUserFormHelper = (props: AddUserProps) => {
  const { afterSubmit, apartmentComplex, towCompanyId, user, apartmentId } = props;
  let { userType } = props;
  const queryClient = useQueryClient();

  const form = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      userType,
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phoneNumber: user?.phoneNumber || '',
      driverBadgeNumber: user?.driverBadgeNumber || '',

      ...(user ? { isTowOperator: user ? (user.isTowOperator ? 'on' : 'off') : '' } : {}),

      ...((userType === 'apartment-complex-owner' ||
        userType === 'tow-company-owner' ||
        userType === 'parking-spaces-provider-owner') &&
      user
        ? { companyName: user?.company?.companyName || user?.towCompany?.companyName }
        : {}),
      ...(userType === 'apartment-complex-employee' ? { apartmentComplex } : {}),
      ...(userType === 'parking-spaces-provider-owner'
        ? { parkingDetails: user?.parkingDetails, isPaidParkingSpaceProvider: user?.isPaidParkingSpaceProvider ? 'on' : '' }
        : {}),
      ...(userType === 'renter' ? { apartmentComplex, apartmentId } : {}),
      ...(userType === 'tow-company-employee' ? { towCompanyId, isTowOperator: user?.isTowOperator ? 'on' : '' } : {}),
    },
  });

  const { mutate: handleCompany, isPending } = useMutation({
    mutationFn: async () => {
      const formData = form.getValues();
      const uType = formData.userType as IUserType;
      if (userType === 'renter' && (!apartmentId || !apartmentComplex)) {
        throw new Error('Apartment id is required');
      }
      if (['apartment-complex-employee', 'apartment-complex-manager'].includes(userType!) && !apartmentComplex) {
        userType = formData.userType as any;
        throw new Error('Apartment complex id is required');
      }
      if (['tow-company-employee', 'tow-company-manager'].includes(userType!) && !towCompanyId) {
        userType = formData.userType as any;
        throw new Error('Company ID is required');
      }
      if (['apartment-complex-owner', 'tow-company-owner'].includes(uType) && !formData.companyName) {
        userType = formData.userType as any;
        throw new Error('Company Name is required');
      }

      if (formData.userType === 'parking-spaces-provider-owner' && (formData as any).isPaidParkingSpaceProvider === 'on') {

        if (!formData.parkingDetails) {
          throw new Error('Parking details are required for paid parking spaces provider');
        }
      }
      const additionalPayload =
        userType === 'tow-company-employee'
          ? { isTowOperator: formData.isTowOperator === 'on' }
          : uType === 'parking-spaces-provider-owner'
          ? {
              isPaidParkingSpaceProvider: formData.isPaidParkingSpaceProvider === 'on',
              parkingDetails: formData.parkingDetails,
              passkey: formData.passkey,
            }
          : {};

      const userTypePayload = userType === 'tow-company-employee' ? { userType: formData.userType } : {};

      const updatePayload: any = {
        ...pick(formData, 'firstName', 'lastName', 'phoneNumber', 'email', 'companyName', 'driverBadgeNumber', 'passkey'),
        ...additionalPayload,
        ...((formData as any).towCompanyId ? { ...pick(formData, 'towCompanyId') } : {}),
      };

      return user?._id && !(formData as any).isNewUser
        ? await updateUser(user._id, updatePayload)
        : await createUser({
            ...omit(formData, 'isNewUser', 'time'),
            ...(userType === 'renter' ? { apartmentId, apartmentComplex } : {}),
            ...((formData as any).isNewUser ? { oldUserId: user._id } : {}),
            userType: userType || uType,
            ...additionalPayload,
            ...userTypePayload,
          });
    },
    onSuccess: () => {
      toaster.create({
        title: 'Success',
        description: user ? 'User has been updated successfully' : 'User has been added successfully',
        type: 'success',
        duration: 10000,
      });

      queryClient.invalidateQueries({
        predicate: ({ queryKey }) => queryKey[1] === 'users',
      });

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

  return { form, handleCompany, isPending, onSubmit };
};

export const AddUpdateUser = (props: AddUserProps) => {
  const { afterSubmit, userType, user, excludeIds, dontAttach, ...rest } = props;
  const { form, isPending, onSubmit } = useUserFormHelper(props);

  const getTitle = () => {
    const titles: any = {
      renter: 'Renter',
      'apartment-complex-owner': 'Apartment Complex',
      'apartment-complex-employee': 'Apartment Complex Employee',
      'apartment-complex-manager': 'Apartment Complex Manager',
      'tow-company-owner': 'Tow Company',
      'tow-company-employee': 'Tow Company Employee',
      'tow-company-manager': 'Tow Company Manager',
      'parking-spaces-provider-owner': 'Parking Spaces Provider',
    };
    return titles[userType || form.watch('userType')] || '';
  };

  return (
    <DialogComponent
      size="xl"
      isOpen={true}
      onOpenChange={() => {
        if (!isPending) afterSubmit({});
      }}
      title={`${user ? 'Update' : 'Add New'} ${getTitle()}`}
    >
      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          {userType === 'renter' ? (
            <RentersView
              {...rest}
              dontAttach={dontAttach}
              excludeIds={excludeIds}
              user={user}
              key={JSON.stringify(form.watch('time' as any) + 'renter')}
            />
          ) : (
            <UserAdditionForm
              userType={userType || 'apartment-complex-owner'}
              user={user}
              key={JSON.stringify(form.watch('time' as any))}
            />
          )}
        </form>
      </FormProvider>

      <MainFooter>
        <ButtonComponent
          className="gradient-btn"
          bg="blue.500 !important"
          onClick={onSubmit}
          disabled={!form.formState.isDirty}
          isLoading={isPending}
        >
          Submit
        </ButtonComponent>
      </MainFooter>
    </DialogComponent>
  );
};
