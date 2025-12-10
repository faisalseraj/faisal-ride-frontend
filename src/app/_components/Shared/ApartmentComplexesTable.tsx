'use client';

import { Box, Card, HStack, Heading, IconButton, Stack, Text, Wrap } from '@chakra-ui/react';
import { Building, Edit, User } from 'lucide-react';
import { Fragment, useState } from 'react';

import { AddNewlicense } from './AddNewLicense';
import { AddUpdateApartmentComplex } from './AddNewApartmentComplex';
import { AddUpdateUser } from './AddUpdateUser';
import { ApartmentsTable } from './ApartmentsTable';
import ButtonComponent from '@/components/Buttons/Button';
import { CustomTable } from './Table';
import CustomTabs from '@/components/ui/tabs';
import { EmployeesTable } from './EmployeesTable';
import { FileText } from 'lucide-react';
import { LicensesView } from '../Forms/NewLicensePlateNumberFormHandler';
import { apartmentDetails } from '../constants/TableFields';
import { useSelf } from '@/app/_hooks/useSelf';

const ApartmentComplexAccordion = ({
  apartment,
  userDetails,
  setActiveApartment,
}: {
  apartment: any;
  userDetails: any;
  setActiveApartment: any;
}) => {
  const Licenses = () => {
    return (
      <Box
        mt={{ md: 8, base: 4 }}
        mb={{ md: 4, base: 2 }}
        p={{ md: 4, base: 1 }}
        as={Card.Root}
        bg="white"
        color={'black'}
        borderRadius="md"
        shadow={{ md: 'lg', base: '' }}
      >
        <Stack flexDir={{ md: 'row', base: 'column' }} justifyContent="space-between" mb={2}>
          <Heading fontSize="md" mb={2}>
            Allowed License Plate Numbers
          </Heading>
          <ButtonComponent className="gradient-btn" onClick={() => setActiveApartment({ ...apartment, type: 'license' })}>
            Add New license plates
          </ButtonComponent>
        </Stack>
        <Wrap spaceX={2}>
          {apartment?.licensePlates?.length ? (
            <LicensesView licenses={apartment?.licensePlates} colorPalette={'blue'} apartmentComplexId={apartment?._id} />
          ) : (
            <Text color="gray.500">No License Plate Numbers added yet</Text>
          )}
        </Wrap>
      </Box>
    );
  };
  return (
    <Card.Root mt={4} shadow={{ md: 'md', base: 'none' }} bg={{ md: 'lightgray', base: 'transparent' }}>
      <Card.Body p={{ md: 4, base: 1 }}>
        <CustomTabs
          variant={'line'}
          items={[
            ...(apartment.allowApartments === 'on'
              ? [
                  {
                    icon: <Building />,
                    title: 'Apartments',
                    value: 'apartments',
                    content: (
                      <ApartmentsTable data={apartment?.apartments} apartmentComplex={apartment} userDetails={userDetails} />
                    ),
                  },
                ]
              : []),
            {
              title: 'Licenses',
              value: 'licenses',
              icon: <FileText />,
              content: <Licenses />,
            },
            {
              title: 'Employees & Manager',
              icon: <User />,
              value: 'employees',
              content: (
                <EmployeesTable
                  mainData={userDetails}
                  employees={apartment?.employees}
                  managers={apartment?.managers}
                  activeData={apartment}
                  header={`Employees of ${apartment?.apartmentComplexName}`}
                />
              ),
            },
            
          ]}
        />
      </Card.Body>
    </Card.Root>
  );
};
export function ApartmentComplexesTable({
  data,
  isLoading,
  pageSize,
  userDetails,
  keyField = '_id',
  filters,
  noCreateButton,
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
  const [newRecords, setNewRecords] = useState([{ apartmentId: '', licensePlate: '' }]);

  return (
    <Fragment>
      {isOpen ? (
        <AddUpdateApartmentComplex
          userId={userDetails?.[keyField]}
          afterSubmit={afterSubmit}
          {...(activeApartment?.type === 'edit' ? { complex: activeApartment } : {})}
          // setNewRecords={setNewRecords}
        />
      ) : null}
      {activeApartment?.[keyField] && activeApartment?.type === 'employee' ? (
        <AddUpdateUser
          afterSubmit={afterSubmit}
          apartmentComplex={activeApartment?.[keyField]}
          userType="apartment-complex-employee"
          // setNewRecords={setNewRecords}
        />
      ) : null}

      {activeApartment?.[keyField] && activeApartment?.type === 'license' ? (
        <AddNewlicense
          afterSubmit={afterSubmit}
          setActiveApartment={setActiveApartment}
          activeApartment={activeApartment}
          newRecords={newRecords}
          setNewRecords={setNewRecords}
        />
      ) : null}

      <CustomTable
        tableId="apartment-complexes-table"
        resizable={true}
        header="Apartment complexes"
        {...(filters ? { filters } : {})}
        headerAction={
          self?.userType === 'admin' &&
          !noCreateButton && (
            <ButtonComponent
              float={'right'}
              my={4}
              onClick={() => setIsOpen(true)}
              className="gradient-btn"
              bg="gray.500 !important"
            >
              Add New Apartment Complex
            </ButtonComponent>
          )
        }
        fields={apartmentDetails(userDetails?.userType)[0].fields}
        items={data ?? []}
        {...(pageSize ? { pageSize } : { noSpacing: true, borderLess: true })}
        {...rest}
        action={(data: any) => {
          return (
            <IconButton
              onClick={() => {
                setActiveApartment({ ...data, type: 'edit' });
                setIsOpen(true);
              }}
            >
              {' '}
              <Edit size="sm" />
            </IconButton>
          );
        }}
        renderAccordion={(apartment: any) => {
          return <ApartmentComplexAccordion {...{ apartment, userDetails, setActiveApartment }} />;
        }}
        isLoading={isLoading}
      ></CustomTable>
    </Fragment>
  );
}
