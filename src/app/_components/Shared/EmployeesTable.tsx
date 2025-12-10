'use client';

import { Box, HStack, IconButton } from '@chakra-ui/react';
import { Fragment, useState } from 'react';

import { AddUpdateUser } from './AddUpdateUser';
import ButtonComponent from '@/components/Buttons/Button';
import { CustomTable } from './Table';
import { Edit } from 'lucide-react';
import { EmployeeDetails } from '../constants/TableFields';
import { EmployeesPage } from './EmployeesPage';
import { PromoteDemoteUsers } from './PromoteDemoteUsers';
import { UnApprovedUsers } from './UnApprovedUsersTable';
import { useSearchParams } from 'next/navigation';
import { useSelf } from '@/app/_hooks/useSelf';

export function EmployeesTable({
  employees,

  managers,
  activeData,
  header,
  userType = 'apartment-complex-employee',
  keyField = '_id',
  mainData,
  setUserType,
}: any) {
  const searchParams = useSearchParams();
  const action = searchParams.get('action');
  const [isOpen, setIsOpen] = useState(action === 'add');
  const [active, setActive] = useState<any>(undefined);
  const { self } = useSelf();
  const afterSubmit = () => {
    // refetch();
    setActive(undefined);
    setIsOpen(false);
  };

  return (
    <Fragment>
      {isOpen ? (
        <AddUpdateUser
          afterSubmit={afterSubmit}
          apartmentComplex={activeData._id}
          userType={active.userType}
          {...(active?._id ? { user: active } : {})}
          towCompanyId={activeData._id}
          // setNewRecords={setNewRecords}
        />
      ) : null}

      <CustomTable
        tableId="employees-table"
        resizable={true}
        header={header}
        mainData={mainData}
        headerAction={
          <ButtonComponent
            className="gradient-btn"
            bg="blue.500 !important"
            width={'200px'}
            onClick={() => {
              setIsOpen(true);
              setActive({
                userType: userType.includes('apartment') ? 'apartment-complex-employee' : 'tow-company-employee',
              });
            }}
          >
            Add New User
          </ButtonComponent>
        }
        action={(data: any) => {
          return (
            <HStack>
              <IconButton
                color={'black'}
                onClick={() => {
                  setActive({
                    ...data,
                    type: 'edit',
                    userType: userType.includes('apartment') ? 'apartment-complex-employee' : 'tow-company-employee',
                  });
                  setIsOpen(true);
                }}
              >
                <Edit size="sm" />
              </IconButton>

              {self?.userType?.includes('renter') || self?.userType?.includes('employee') ? null : (
                <PromoteDemoteUsers data={data} status="promote" />
              )}
            </HStack>
          );
        }}
        keyField={keyField}
        fields={EmployeeDetails(userType, true, { noCompanyName: true })[0].fields}
        items={employees ?? []}
        noSpacing
        borderLess
      ></CustomTable>
      <Box my={2} />

      {self?.userType?.includes('renter') || self?.userType?.includes('employee') ? null : (
        <CustomTable
          tableId="managers-table"
          resizable={true}
          header={'Managers'}
          mainData={mainData}
          action={(data: any) => {
            return (
              <HStack>
                <IconButton
                  color={'black'}
                  onClick={() => {
                    setActive({
                      ...data,
                      type: 'edit',
                      userType: userType.includes('apartment') ? 'apartment-complex-manager' : 'tow-company-manager',
                    });
                    setIsOpen(true);
                  }}
                >
                  <Edit size="sm" />
                </IconButton>
                <Box>
                  <PromoteDemoteUsers data={data} status="demote" />
                </Box>
              </HStack>
            );
          }}
          keyField={keyField}
          fields={EmployeeDetails(userType, true, { noCompanyName: true })[0].fields}
          items={managers?.filter((manager: any) => manager?.id?.toString() !== self?.id?.toString()) ?? []}
          noSpacing
          borderLess
        ></CustomTable>
      )}

      {/* {userType.includes('tow-company') && (
        <UnApprovedUsers requestCreatedBy={activeData._id} userType={'parking-spaces-provider-owner'} />
      )} */}

      <EmployeesPage towCompanyId={activeData?._id} params={{ type: 'parking-spaces-provider-owner' }} />
    </Fragment>
  );
}
