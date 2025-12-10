'use client';

import { Fragment, useState } from 'react';
import { IconButton, Stack } from '@chakra-ui/react';
import { User as UserIcon, UserX } from 'lucide-react';
import { attachRenterToApartment, removeRenterFromApartment } from '@/app/_services/apartmentComplex.service';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { AddUpdateUser } from './AddUpdateUser';
import ButtonComponent from '@/components/Buttons/Button';
import { ConfirmationDialog } from './Confirmation';
import { CustomTable } from './Table';
import { OccupantList } from './Occupants';
import { User } from '@/app/_types';
import { renters } from '../constants/TableFields';
import { toaster } from '@/components/ui/toaster';
import { useGetRentersByApartmentId } from '@/app/_hooks/useGetRentersByApartmentId';
import { useSelf } from '@/app/_hooks/useSelf';

const useDeleteRenter = () => {
  const queryClient = useQueryClient();
  const { mutateAsync: removeRenter, isPending } = useMutation({
    mutationFn: async ({ apartmentId, renterId }: { apartmentId: string; renterId: string }) => {
      if (!apartmentId || !renterId) {
        throw new Error('Apartment id and renter Id is required');
      }

      return await removeRenterFromApartment(apartmentId, renterId);
    },
    onSuccess: () => {
      toaster.create({
        title: 'Success',
        description: 'User has been successfully removed from this apartment',
        type: 'success',
        duration: 10000,
      });
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) => {
          return queryKey[1] === 'users';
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
      console.error('Failed to add or update user');
    },
  });

  return { removeRenter, isPending };
};

const useAttachRenter = () => {
  const queryClient = useQueryClient();
  const { mutateAsync: attachRenter, isPending } = useMutation({
    mutationFn: async (data: { apartmentId: string; renterId: string; apartmentComplexId: string }) => {
      if (!data.apartmentId || !data.renterId || !data?.apartmentComplexId) {
        throw new Error('Apartment id and renter Id is required');
      }

      return await attachRenterToApartment(data);
    },
    onSuccess: () => {
      toaster.create({
        title: 'Success',
        description: 'Renter has been successfully attached to this apartment',
        type: 'success',
        duration: 10000,
      });
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) => {
          return queryKey[1] === 'users';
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
      console.error('Failed to attach renter');
    },
  });

  return { attachRenter, isPending };
};
export function RentersByApartmentIDTable({
  apartmentId,
  apartmentComplex,
  maxRentersAllowed,
  existingRenters,
  keyField,
  ...rest
}: any) {
  const { self } = useSelf();
  const [activeRenter, setActiveRenter] = useState<{ renter: any; apartment: any; type: any }>({
    renter: undefined,
    apartment: undefined,
    type: '',
  });
  const [isOpen, setIsOpen] = useState(false);
  const afterSubmit = () => {
    // refetch();
    setActiveRenter({ apartment: {}, renter: {}, type: '' });
    setIsOpen(false);
  };

  const { data, isLoading } = useGetRentersByApartmentId(apartmentId);

  const { isPending, removeRenter } = useDeleteRenter();
  const { isPending: isLoadin, attachRenter } = useAttachRenter();

  const onClickAttach = (user: User) => {
    setActiveRenter({
      renter: user,
      type: 'attach',
      apartment: undefined,
    });
  };
  return (
    <Fragment>
      {activeRenter?.type === 'delete' && (
        <ConfirmationDialog
          size="lg"
          confirmText="Yes, Remove Renter"
          rejectText="Cancel"
          isLoading={isPending}
          onHide={() => setActiveRenter({} as any)}
          onConfirm={async () => {
            await removeRenter({
              apartmentId,
              renterId: activeRenter?.renter?._id,
            });
            setActiveRenter({} as any);
          }}
          onReject={() => setActiveRenter({} as any)}
          title="Remove Renter from Apartment"
        >
          Are you sure you want to remove this renter from the apartment?
          <br />
          <br />
          This action will:
          <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
            <li>Remove all occupants linked to the renter</li>
            <li>Transfer their license plates to the apartment complex pool</li>
          </ul>
          <br />
          These changes are permanent and cannot be undone. You’ll still be able to reassign licenses or add the renter again
          later if needed.
        </ConfirmationDialog>
      )}

      {activeRenter?.type === 'attach' && (
        <ConfirmationDialog
          size="lg"
          confirmText="Yes, Attach Renter"
          rejectText="Cancel"
          isLoading={isLoadin}
          onHide={() => setActiveRenter({} as any)}
          onConfirm={async () => {
            await attachRenter({
              apartmentId,
              apartmentComplexId: apartmentComplex._id as string,
              renterId: activeRenter?.renter?._id,
            });

            afterSubmit();
          }}
          onReject={() => setActiveRenter({} as any)}
          title="Confirm Renter Attachment"
        >
          Are you sure you want to attach this renter to the selected apartment?
          <br />
          <br />
          This will associate the renter with the apartment. However, please note:
          <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
            <li>License plates must be added separately.</li>
            <li>Occupants will not be transferred and must be created manually.</li>
          </ul>
        </ConfirmationDialog>
      )}

      {activeRenter?.type === 'create-update' ? (
        <AddUpdateUser
          afterSubmit={afterSubmit}
          {...(activeRenter?.renter?._id ? { user: activeRenter.renter } : {})}
          apartmentComplex={apartmentComplex?._id}
          apartmentId={apartmentId}
          excludeIds={existingRenters}
          userType="renter"
          {...{ onClickAttach }}
          // setNewRecords={setNewRecords}
        />
      ) : null}
      <CustomTable
        tableId="renters-by-apartment-table"
        resizable={true}
        header="Renters of this Apartment"
        headerAction={
          (maxRentersAllowed ?? 0) > (data?.length ?? 0) ? (
            <ButtonComponent
              float={'right'}
              my={4}
              onClick={() => setActiveRenter({ ...data, type: 'create-update' } as any)}
              className="gradient-btn"
              bg="gray.500 !important"
            >
              Add New Renter
            </ButtonComponent>
          ) : (
            <></>
          )
        }
        keyField="_id"
        fields={renters()[0].fields}
        items={data ?? []}
        {...rest}
        {...(self?.userType !== 'admin' && !self?.userType?.includes('apartment-complex')
          ? {}
          : {
              action: (thisData: any) => {
                return (
                  <Stack alignItems={'flex-start'}>
                    <IconButton
                      onClick={() => {
                        setActiveRenter({ ...thisData, type: 'create-update' });
                      }}
                      color="black"
                    >
                      <UserIcon size="sm" color="black" /> Update/Change Renter
                    </IconButton>

                    <IconButton
                      onClick={() => {
                        setActiveRenter({ ...thisData, type: 'delete' });
                      }}
                      color="black"
                    >
                      <UserIcon size="sm" color="black" /> Remove Renter
                    </IconButton>
                    {/* <IconButton
                      onClick={() => {
                        setActiveRenter({ ...thisData, type: 'renter' });
                      }}
                      color="black"
                    >
                      <User size="sm" color="black" /> Remove Renter
                    </IconButton> */}

                    {/* <IconButton
                      onClick={() => {
                        setActiveRenter({ ...data, type: 'renter' });
                      }}
                      color="black"
                    >
                      <User size="sm" color="black" /> {data?.renter?.email ? 'Update' : 'Add'} Renter
                    </IconButton> */}
                    {/* {data?.renter?.email ? (
                      <IconButton
                        onClick={() => {
                          setActiveRenter({ ...data, type: 'occupant' });
                        }}
                        color="black"
                      >
                        <MdPeopleAlt size="sm" color="black" /> {'Add'} Occupant
                      </IconButton>
                    ) : null} */}
                  </Stack>
                );
              },

              accordionText: 'Manage Occupants',
              accordionDiasbled: (data: any) => {
                return !data?.renter?.isVerified;
              },
              renderAccordion: (data) => {
                return (
                  <Fragment>
                    <OccupantList
                      disabled={!data?.renter?.isVerified}
                      apartment={data?.apartment}
                      apartmentComplex={apartmentComplex?._id}
                      apartmentId={apartmentId}
                      renter={data?.renter?._id}
                      allOccupants={data?.renter?.occupants}
                    />
                  </Fragment>
                );
              },
            })}
        isLoading={isLoading}
      ></CustomTable>
    </Fragment>
  );
}
