'use client';

import * as yup from 'yup';

import { Badge, Box, Text, Wrap } from '@chakra-ui/react';
import { FormProvider, useForm } from 'react-hook-form';
import { addUpdateDeleteLicenseRenter, attachLicense } from '@/app/_services/company.service';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import dynamic from 'next/dynamic';
import { pick } from 'lodash';
import { toaster } from '@/components/ui/toaster';
import { yupResolver } from '@hookform/resolvers/yup';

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

const LicenseForm = dynamic(() => import('../Forms/LicenseForm').then(mod => ({ default: mod.LicenseForm })), {
  loading: () => (
    <Box h="300px" w="600px" bg="gray.100" borderRadius="md" />
  ),
  ssr: false
});

const schema = yup.object({
  _id: yup.string(),
  status: yup.string().required('First Name is required'),
  plate: yup.string().required('Last Name is required'),
  stateShort: yup.object().required('User Type is required'),
});
interface AddLicenseProps {
  afterSubmit: (data: any) => void;
  apartmentComplex: string;
  license?: { plate: string; stateShort: string; _id?: string; status: 'new' | 'updated' | 'deleted' };
  apartmentId: string;
  status: string;
  mainData?: any;
  renterId: string;
  renterAvailableLicenses?: any;
}

export const getApartmentDetailsFromLicenseId = (mainData: any, licenseId: string) => {
  let params = {
    renterId: undefined,
    apartmentComplex: undefined,
    apartmentId: undefined,
  };

  mainData?.apartmentComplexes?.some((apartmentComplex: any) => {
    return apartmentComplex.apartments?.some((apartment: any) => {
      const thisLicens = apartment.licensePlates?.some(({ _id }: any) => {
        if (_id.toString() === licenseId.toString()) {
          params = {
            renterId: apartment.renter?.id,
            apartmentComplex: apartmentComplex._id,
            apartmentId: apartment._id,
          };
          return true;
        }
        return false;
      });
      return thisLicens;
    });
  });
  return params;
};

export const useAddUpdateDeleteLicenseRenter = ({ renterId, mainData }: { renterId?: string; mainData?: any }) => {
  const queryClient = useQueryClient();

  const { mutate: addUpdateAndDeleteLicense, isPending } = useMutation({
    mutationFn: async ({ apartmentComplex, apartmentId, ...rest }: any) => {
      if (mainData) {
        const params = getApartmentDetailsFromLicenseId(mainData, rest._id) as any;
        apartmentComplex = params?.apartmentComplex;
        apartmentId = params?.apartmentId;
        renterId = params?.renterId;
      }
      if (!apartmentComplex || !apartmentId || !renterId) {
        throw new Error('Apartment complex, apartment id and renter is equired for this operation');
      }
      return await addUpdateDeleteLicenseRenter(apartmentComplex, apartmentId, { ...rest, renterId });
    },
    onSuccess: (data) => {
      const { status } = data as any;
      const text = status === 'new' ? 'added' : status === 'updated' ? 'updated' : 'deleted';
      toaster.create({
        title: 'Success',
        description: `License plate number has been ${text} successfully`,
        type: 'success',
        duration: 10000,
      });
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) => {
          return queryKey[1] === 'users' || queryKey[0] === 'self';
        },
      });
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
    addUpdateAndDeleteLicense,
    isPending,
  };
};
const useLicenseFormHelper = (props: AddLicenseProps) => {
  const { afterSubmit, license, status } = props;
  let { apartmentComplex, apartmentId, renterId } = props;

  const onSubmit = async () => {
    handleCompany();
  };
  const queryClient = useQueryClient();
  const { mutate: handleCompany, isPending } = useMutation({
    mutationFn: async () => {
      const formData = form.getValues();

      if (!apartmentComplex || !apartmentId) {
        throw new Error('Apartment and Renter details are required');
      }
      const stateShort = (formData.stateShort as any)?.value;
      return license?._id
        ? await addUpdateDeleteLicenseRenter(apartmentComplex, apartmentId, {
            ...pick(formData, 'plate', '_id', 'status'),
            stateShort,
            renterId,
          })
        : await await addUpdateDeleteLicenseRenter(apartmentComplex, apartmentId, {
            ...pick(formData, 'plate'),
            stateShort,
            status: 'new',
            renterId,
          });
    },
    onSuccess: (data) => {
      const { status } = data as any;
      const text = status === 'new' ? 'added' : status === 'updated' ? 'updated' : 'deleted';
      toaster.create({
        title: 'Success',
        description: `License plate number has been ${text} successfully`,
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

  const { mutate: attachExisting, isPending: isAttaching } = useMutation({
    mutationFn: async (licenseId: string) => {
      return await attachLicense({ apartmentComplexId: apartmentComplex, apartmentId, licenseId, renterId });
    },
    onSuccess: (data) => {
      const text = 'attached';
      toaster.create({
        title: 'Success',
        description: `License plate number has been ${text} successfully`,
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
      plate: license?.plate || '',
      stateShort: { value: license?.stateShort, label: license?.stateShort } as any,
      status,
      _id: license?._id || '',
    },
  });

  return { form, handleCompany, isPending, onSubmit, attachExisting, isAttaching };
};

export const AddUpdateLicense = (props: AddLicenseProps) => {
  const { afterSubmit, license, renterAvailableLicenses } = props;
  const { form, handleCompany, isPending, onSubmit, attachExisting, isAttaching } = useLicenseFormHelper(props);
  console.log(renterAvailableLicenses, 'renterAvailableLicensesrenterAvailableLicenses');

  const additionalView = () => {
    return (
      <Box>
        <Text fontSize="xl" fontWeight="bold" mb={4}>
          Available Licenses - click on the attach for quick use
        </Text>
        <Wrap my={2}>
          {renterAvailableLicenses?.map((plate: any, index: any) => (
            <Box>
              <ButtonComponent isLoading={isAttaching} onClick={() => attachExisting(plate?._id)} mb={2}>
                Attach
              </ButtonComponent>

              <Badge
                key={index}
                variant="outline"
                outlineColor={'gray.300'}
                p={3}
                rounded="full"
                fontSize="sm"
                display="flex"
                alignItems="center"
                justifyContent="space-between"
              >
                <Text color={'gray.700'}>{`${plate.stateShort} ${plate.plate}`}</Text>
              </Badge>
            </Box>
          ))}
        </Wrap>
      </Box>
    );
  };
  return (
    <DialogComponent
      size="xl"
      isOpen={true}
      onOpenChange={() => {
        if (isPending) return;

        afterSubmit({});
      }}
      title={`${license?._id ? 'Update' : 'Add'} License Plate`}
    >
      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <LicenseForm additionalView={additionalView} />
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
          {license?._id ? 'Update' : 'Add New License'}
        </ButtonComponent>
      </MainFooter>
    </DialogComponent>
  );
};
