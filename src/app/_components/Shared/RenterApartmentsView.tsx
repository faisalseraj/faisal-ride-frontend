'use client';

import { Box, Card, Heading, Stack } from '@chakra-ui/react';
import { apartmentsForRenter, renterEmployeesAndManagers } from '../constants/TableFields';

import { CustomTable } from './Table';
import { Fragment } from 'react';
import { OccupantList } from './Occupants';
import { useSelf } from '@/app/_hooks/useSelf';

export function RenterApartmentsView() {
  const { self } = useSelf();


  return (
    <Fragment>

      <Box mb={4} as={Card.Root} bg="white" color={'black'} p={4} borderRadius="md" shadow="sm">
        <Box mb={4} display="flex" justifyContent="space-between" alignItems="center">
          <Stack gap={2}>
            {/* {self?.userType.includes('tow-company') ? null : ( */}
            <Heading fontSize="md">
              You can manage your licenses, and occupants for each apartment with the previlage to email to your apartment
              complex manager.
            </Heading>
          </Stack>
        </Box>
      </Box>
      <CustomTable
        tableId="renter-apartments-table"
        resizable={true}
        header="Apartments"
        // {...(filters ? { filters } : {})}

        fields={apartmentsForRenter()[0].fields}
        items={self?.myApartment ?? []}
        renderAccordion={(data) => {

          // <CustomTable
          return (
            <Box>
              <OccupantList
                apartment={data?.apartment}
                renter={self?.id as string}
                apartmentComplex={data?.apartmentComplex}
                apartmentId={data?.apartment?._id}
                allOccupants={self?.occupants ?? []}
              />
              <CustomTable
                tableId="renter-employees-managers-table"
                resizable={true}
                header="Managers and Employees"
                fields={renterEmployeesAndManagers[0].fields}
                items={[...data?.employees, ...data?.managers]}
              />
            </Box>
          );
        }}
      ></CustomTable>
    </Fragment>
  );
}
