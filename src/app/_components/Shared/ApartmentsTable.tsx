'use client';

import { Fragment, useState } from 'react';
import { IconButton, Stack } from '@chakra-ui/react';

import { AddUpdateApartment } from './AddUpdateApartment';
import ButtonComponent from '@/components/Buttons/Button';
import { CustomTable } from './Table';
import { Edit } from 'lucide-react';
import { RentersByApartmentIDTable } from './RentersByApartmentID';
import { apartments } from '../constants/TableFields';
import { useSelf } from '@/app/_hooks/useSelf';

export function ApartmentsTable({
  data,
  isLoading,
  pageSize,
  userDetails,
  keyField = '_id',
  filters,
  apartmentComplex,
  ...rest
}: any) {
  const { self } = useSelf();
  const [activeApartment, setActiveApartment] = useState<any>({});
  const [isOpen, setIsOpen] = useState(false);
  const afterSubmit = () => {
    // refetch();

    setActiveApartment({});
    setIsOpen(false);
  };

  return (
    <Fragment>
      {isOpen ? (
        <AddUpdateApartment
          userId={userDetails?.[keyField]}
          afterSubmit={afterSubmit}
          apartmentComplex={apartmentComplex}
          {...(activeApartment?.type === 'edit' ? { apartment: activeApartment } : {})}
          // setNewRecords={setNewRecords}
        />
      ) : null}

      <CustomTable
        tableId="apartments-table"
        resizable={true}
        header="Apartments"
        // {...(filters ? { filters } : {})}
        headerAction={
          self?.userType === 'admin' &&
          apartmentComplex?.maxApartments > (apartmentComplex?.apartments?.length || 0) && (
            <ButtonComponent
              float={'right'}
              my={4}
              onClick={() => setIsOpen(true)}
              className="gradient-btn"
              bg="gray.500 !important"
            >
              Add New Apartment
            </ButtonComponent>
          )
        }
        fields={apartments(userDetails?.userType)[0].fields}
        items={data ?? []}
        mainData={userDetails}
        // {...(pageSize ? { pageSize } : { noSpacing: true, borderLess: true })}
        {...rest}
        {...(self?.userType !== 'admin' && !self?.userType?.includes('apartment-complex')
          ? {}
          : {
              action: (data: any) => {
                return (
                  <Stack alignItems={'flex-start'}>
                    <IconButton
                      onClick={() => {
                        setActiveApartment({ ...data, type: 'edit' });
                        setIsOpen(true);
                      }}
                      color="black"
                    >
                      <Edit size="sm" color="black" /> Edit Apartment
                    </IconButton>
                  </Stack>
                );
              },

              accordionText: 'Manage Renters',
              renderAccordion: (data) => {

                return (
                  <RentersByApartmentIDTable
                    maxRentersAllowed={data?.maxRentersAllowed}
                    apartmentComplex={apartmentComplex}
                    keyField={'_id'}
                    existingRenters={data?.renters ?? []}
                    apartmentId={data._id}
                  />
                );
              },
            })}
        isLoading={isLoading}
      ></CustomTable>
    </Fragment>
  );
}
