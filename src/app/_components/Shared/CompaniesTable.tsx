'use client';

import { EmployeeDetails, companyGroups, towCompanyGroups } from '../constants/TableFields';
import { Fragment, useState } from 'react';
import { HStack, IconButton } from '@chakra-ui/react';

import { AddUpdateUser } from './AddUpdateUser';
import { ApartmentComplexesTable } from './ApartmentComplexesTable';
import ButtonComponent from '@/components/Buttons/Button';
import { CustomTable } from './Table';
import { Edit } from 'lucide-react';
import { EmployeesTable } from './EmployeesTable';
import { PasskeyReveal } from '../PasskeyReveal';
import UserFilter from '../Forms/Filters';
import { queryCompanies } from '@/app/_services/company.service';
import { useDebounce } from '@/app/_utils/useDebounced';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import { useSelf } from '@/app/_hooks/useSelf';

export function CompaniesTable() {
  const [page, setPage] = useState(1);
  const [active, setActive] = useState<any>(undefined);
  const { self } = useSelf();
  const [userType, setNewUserType] = useState<any>(undefined);
  const [limit, setLimit] = useState(10);
  const searchParams = useSearchParams();
  const [filter, setFilter] = useState<any>({
    userType: searchParams.get('userType') ?? 'apartment-complex-owner',
  });
  const [search, setSearch] = useState('');

  const handlePageChange = (page: number) => {
    setPage(page);
  };

  const handlelimitChange = (limit: number) => {
    setLimit(limit);
  };
  const debouncedSearch = useDebounce(search, 500);
  const {
    data: dataFromAPI,
    isLoading,
    refetch,
    error,
  } = useQuery({
    queryKey: ['all companies', 'users', page, limit, filter, debouncedSearch],
    queryFn: async () => {
      const data = await queryCompanies(
        {
          page,
          limit,
          ...filter,
          ...(debouncedSearch ? { search: encodeURIComponent(debouncedSearch) } : {}),
        },
        filter?.userType
      );

      return data; // Simulating API response
    },
    // enabled: !!debouncedSearch && !!filter.userType,
  });

  const afterSubmit = () => {
    refetch();
    setActive(undefined);
    setNewUserType(undefined);
  };
  return (
    <>
      {userType ? (
        <AddUpdateUser
          // userType={userType}
          afterSubmit={afterSubmit}
          // setNewRecords={setNewRecords}
        />
      ) : null}
      <ButtonComponent
        float={'right'}
        my={4}
        onClick={() => setNewUserType('apartment-complex-owner')}
        className="gradient-btn"
        bg="gray.500 !important"
      >
        Onboard new company
      </ButtonComponent>
      {filter?.userType === 'apartment-complex-owner' ? (
        <Fragment>
          {!!active ? (
            <AddUpdateUser
              userType="apartment-complex-owner"
              afterSubmit={afterSubmit}
              user={active}
              // setNewRecords={setNewRecords}
            />
          ) : null}
          <CustomTable
            tableId="apartment-complexes-owner-table"
            resizable={true}
            filters={() => {
              return <UserFilter onFilterChange={setFilter} search={search} setSearch={setSearch} />;
            }}
            header="Apartment complexes owner"
            // headerAction={

            // }
            fields={companyGroups(self?.userType as any)[0].fields}
            items={dataFromAPI?.results ?? []}
            page={page}
            pageSize={limit}
            openAllAccordion={dataFromAPI?.totalResults === 1}
            count={dataFromAPI?.totalResults || 0}
            onPageChange={handlePageChange}
            isLoading={isLoading}
            action={(data: any) => {
              return (
                <IconButton onClick={() => setActive(data)}>
                  <Edit size="sm" />
                </IconButton>
              );
            }}
            renderAccordion={(companyDetails: any) => {
              const data = companyDetails?.apartmentComplexes || [];
              return <ApartmentComplexesTable data={data} userDetails={companyDetails} isLoading={isLoading} />;
            }}
            onPageSizeChange={handlelimitChange}
          />
        </Fragment>
      ) : filter?.userType === 'tow-company-owner' ? (
        <Fragment>
          {active?._id ? (
            <AddUpdateUser
              afterSubmit={afterSubmit}
              // apartmentComplex={active?._id}
              userType="tow-company-owner"
              user={active}
              // setNewRecords={setNewRecords}
            />
          ) : null}
          <CustomTable
            tableId="tow-companies-table"
            resizable={true}
            {...(self?.userType === 'admin' || self?.userType === 'apartment-complex-owner'
              ? {
                  filters: () => <UserFilter setSearch={setSearch} search={search} onFilterChange={setFilter} />,
                  page: page,
                  pageSize: limit,
                  count: dataFromAPI?.totalResults || 0,
                }
              : {})}
            header="Tow companies"
     
            fields={towCompanyGroups(self?.userType as any)[0].fields}
            items={dataFromAPI?.results ?? []}
            onPageChange={handlePageChange}
            isLoading={isLoading}
            action={(data: any) => {
              return (
                <IconButton
                  onClick={() => {
                    setActive({ ...data, type: 'edit' });
                  }}
                >
                  {' '}
                  <Edit size="sm" />
                </IconButton>
              );
            }}
            openAllAccordion={self?.userType === 'tow-company-owner'}
            renderAccordion={(companyDetails: any) => {
              return (
                <EmployeesTable
                  employees={companyDetails?.employees}
                  managers={companyDetails?.managers}
                  activeData={companyDetails}
                  keyField="_id"
                  userType="tow-company-employee"
                  header={`Employees of ${companyDetails?.towCompany?.companyName}`}
                />
              );
            }}
            onPageSizeChange={handlelimitChange}
          />
        </Fragment>
      ) :
       filter?.userType === 'parking-spaces-provider-owner' ? (
        <Fragment>
          {active?._id ? (
            <AddUpdateUser
              afterSubmit={afterSubmit}
              // apartmentComplex={active?._id}
              userType="parking-spaces-provider-owner"
              user={active}
              // setNewRecords={setNewRecords}
            />
          ) : null}
          <CustomTable
            tableId="parking-spaces-provider-table"
            resizable={true}
            {...(self?.userType === 'admin' || self?.userType === 'apartment-complex-owner'
              ? {
                  filters: () => <UserFilter setSearch={setSearch} search={search} onFilterChange={setFilter} />,
                  page: page,
                  pageSize: limit,
                  count: dataFromAPI?.totalResults || 0,
                }
              : {})}
            header="Parking spaces provider"
     
            fields={companyGroups(self?.userType as any)[0].fields}
            items={dataFromAPI?.results ?? []}
            onPageChange={handlePageChange}
            isLoading={isLoading}
            action={(data: any) => {
              return (
                <HStack gap={2}>
                  <IconButton
                    onClick={() => {
                      setActive({ ...data, type: 'edit' });
                    }}
                  >
                    {' '}
                    <Edit size="sm" />
                  </IconButton>
                  {(self?.userType === 'admin' || self?.userType === 'parking-spaces-provider-owner') && (
                    <PasskeyReveal
                      pspId={data._id}
                      towCompanyId={data.towCompanyId}
                      companyName={data.company?.companyName || data.towCompany?.companyName}
                    />
                  )}
                </HStack>
              );
            }}
            openAllAccordion={self?.userType === 'parking-spaces-provider-owner'}
            renderAccordion={(companyDetails: any) => {
              return (
                <EmployeesTable
                  employees={companyDetails?.employees}
                  managers={companyDetails?.managers}
                  activeData={companyDetails}
                  keyField="_id"
                  userType="parking-spaces-provider-employee"
                  header={`Employees of ${companyDetails?.parkingSpacesProvider?.companyName}`}
                />
              );
            }}
            onPageSizeChange={handlelimitChange}
          />
        </Fragment>
      ) : (
        <Fragment>
          {active?._id ? (
            <AddUpdateUser
              afterSubmit={afterSubmit}
              dontAttach
              // apartmentComplex={active.apartmentComplex._id}
              userType={active.userType}
              {...(active?._id ? { user: active } : {})}
              towCompanyId={active.towCompanyId}
              // setNewRecords={setNewRecords}
            />
          ) : null}
          <CustomTable
            tableId="employee-details-table"
            resizable={true}
            filters={() => {
              return <UserFilter onFilterChange={setFilter} search={search} setSearch={setSearch} />;
            }}
            fields={EmployeeDetails(searchParams.get('userType') as any, true, { defaultKey: '_id', noCompanyName: true })[0].fields}
            items={dataFromAPI?.results ?? []}
            page={page}
            pageSize={limit}
            count={dataFromAPI?.totalResults || 0}
            onPageChange={handlePageChange}
            isLoading={isLoading}
            action={(data: any) => {
              return (
                <HStack>
                  <IconButton
                    onClick={() => {
                      setActive({
                        ...data,
                        type: 'edit',
                        userType: searchParams.get('userType'),
                      });
                    }}
                  >
                    <Edit size="sm" />
                  </IconButton>
                </HStack>
              );
            }}
            onPageSizeChange={handlelimitChange}
          />
        </Fragment>
      )}
    </>
  );
}
