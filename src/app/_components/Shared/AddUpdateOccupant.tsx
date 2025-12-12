'use client';

import * as yup from 'yup';

import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { FormProvider, useForm } from 'react-hook-form';
import { Grid, Text } from '@chakra-ui/react';
import {
  addUpdateDeleteLicenseRenter,
  attachOccupantToApartment,
  createOccupant,
  deleteOccupant,
  updateOccupant,
} from '@/app/_services/company.service';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import ButtonComponent from '@/components/Buttons/Button';
import { IOccupant } from '@/app/_types';
import { OccupantCard } from './Occupants';
import { OccupantForm } from '../Forms/OccupantForm';
import { getApartmentDetailsFromLicenseId } from './AddUpdateDeleteLicense';
import { pick } from 'lodash';
import { toaster } from '@/components/ui/toaster';
import { yupResolver } from '@hookform/resolvers/yup';

const schema = yup.object({
  dob: yup.string(),
  firstName: yup.string().required('First Name is required'),
  lastName: yup.string().required('Last Name is required'),
  userType: yup.string().required('User Type is required'),
  apartmentComplex: yup.string(),
  relation: yup.string(),
  apartmentId: yup.string(),
  renterId: yup.string(),
});
interface AddUserProps {
  afterSubmit: (data: any) => void;
  apartmentComplex?: string;
  occupant?: IOccupant;
  availableOccupants?: IOccupant[];
  renter?: string;
  apartmentId?: string;
}

export const useDeleteOccupant = (afterSubmit: any) => {
  const queryClient = useQueryClient();

  const { mutate: removeOccupant, isPending } = useMutation({
    mutationFn: async (data: { renterId: string; occupantId: string; type: 'permanent' | 'detached' }) => {
      return await deleteOccupant(data);
    },
    onSuccess: () => {
      toaster.create({
        title: 'Success',
        description: 'Occupant has been removed successfully',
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
        description: error?.message,
        type: 'error',
        duration: 10000,
      });
      console.error('Failed to remove occupant');
    },
  });
  return {
    removeOccupant,
    isPending,
  };
};

const useOccupantFormHelper = (props: AddUserProps) => {
  const { afterSubmit, apartmentComplex, renter, apartmentId, occupant } = props;

  const onSubmit = async () => {
    handleCompany();
  };
  const queryClient = useQueryClient();
  const { mutate: handleCompany, isPending } = useMutation({
    mutationFn: async () => {
      const formData = form.getValues();
      if (!apartmentComplex || !apartmentId || !renter) {
        throw new Error('Apartment and Renter details are required');
      }

      return occupant?._id
        ? await updateOccupant({
            _id: occupant?._id,
            ...pick(
              formData,
              'firstName',
              'lastName',
              'dob',
              'occupantId',
              'apartmentComplex',
              'apartmentId',
              'renterId',
              'relation'
            ),
          })
        : await createOccupant(
            pick(
              formData,
              'firstName',
              'lastName',
              'dob',
              'phoneNumber',
              'email',
              'apartmentComplex',
              'apartmentId',
              'renterId',
              'relation'
            )
          );
    },
    onSuccess: () => {
      toaster.create({
        title: 'Success',
        description: occupant?._id ? 'Occupant has been updated successfully' : 'Occupant has been added successfully',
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
        description: error?.message,
        type: 'error',
        duration: 10000,
      });
      console.error('Failed to add or update user');
    },
  });

  const { mutate: attachOccupant, isPending: isAttaching } = useMutation({
    mutationFn: async (occupantId: string) => {
      const formData = form.getValues();

      if (!apartmentComplex || !apartmentId || !renter || !occupantId) {
        throw new Error('Apartment and Renter details are required');
      }

      return await attachOccupantToApartment({
        renterId: renter,
        occupantId,
        apartmentComplex,
        apartmentId,
      });
    },
    onSuccess: () => {
      toaster.create({
        title: 'Success',
        description: 'Occupant has been successfully attached to this apartment',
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
      firstName: occupant?.firstName || '',
      lastName: occupant?.lastName || '',
      dob: occupant?.dob || '',
      relation: occupant?.relation || '',
      apartmentComplex: apartmentComplex || '',
      apartmentId: apartmentId || '',
      renterId: renter || '',
    },
  });

  return { form, handleCompany, isPending, onSubmit, attachOccupant, isAttaching };
};

export const AddUpdateOccupant = (props: AddUserProps) => {
  const { afterSubmit, apartmentComplex, apartmentId, renter, occupant, availableOccupants } = props;
  const { form, handleCompany, isPending, onSubmit, attachOccupant, isAttaching } = useOccupantFormHelper({
    afterSubmit,
    renter,
    occupant,
    apartmentComplex,
    apartmentId,
  });
  const onClick = (occupantId: string) => async () => {
    await attachOccupant(occupantId);
  };
  const additionalView = () => {
    // debugger
    return availableOccupants?.length && availableOccupants?.length > 0 ? (
      <>
        <Text fontWeight="bold" fontSize="lg">
          Available Occupants for attaching to this apartment
        </Text>
        <Text fontSize="sm" color="gray.600" mb={2}>
          Click on the PLUS icon to attach an occupant to the apartment
        </Text>
        <Grid gap={4} templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', xl: 'repeat(2, 1fr)' }}>
          {(availableOccupants ?? [])?.map((occupant) => (
            <OccupantCard
              isLoading={isAttaching}
              attachOnly
              onClick={onClick(occupant._id!)}
              key={occupant._id}
              occupant={occupant}
              renter={renter}
            />
          ))}
        </Grid>
      </>
    ) : null;
  };
  return (
    <DialogComponent
      size="xl"
      isOpen={true}
      onOpenChange={() => {
        if (isPending || isAttaching) return;

        afterSubmit({});
      }}
      title={`${occupant?._id ? 'Update' : 'Add'} Occupant`}
    >
      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <OccupantForm additionalView={additionalView} />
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
          {occupant?._id ? 'Update' : 'Add New Occupant'}
        </ButtonComponent>
      </MainFooter>
    </DialogComponent>
  );
};
