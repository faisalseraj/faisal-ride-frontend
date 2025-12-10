'use client';

import { Fragment, useState } from 'react';

import { AddUpdateUser } from './AddUpdateUser';
import { CreateParkingSpaceProvider } from './CreateParkingSpaceProviderUnpaid';
import { CustomTable } from './Table';
import { Edit } from 'lucide-react';
import { EmployeesTable } from './EmployeesTable';
import { IconButton } from '@chakra-ui/react';
import UserFilter from '../Forms/Filters';
import { queryTowCompanies } from '@/app/_services/tow-company.service';
import { towCompanyGroups } from '../constants/TableFields';
import { useDebounce } from '@/app/_utils/useDebounced';
import { useQuery } from '@tanstack/react-query';
import { useSelf } from '@/app/_hooks/useSelf';

export function TowCompaniesTable() {
  const { self } = useSelf();
  const [page, setPage] = useState(1);
  const [active, setActive] = useState<any>({});
  const [filter, setFilter] = useState({});
  const [search, setSearch] = useState('');

  const [limit, setLimit] = useState(10);

  const handlePageChange = (page: number) => {
    setPage(page);
  };

  const handlelimitChange = (limit: number) => {
    setLimit(limit);
  };

  const debouncedSearch = useDebounce(search, 500);
  // console.log(debouncedSearch, "debounced search is here")
  const { data, isLoading } = useQuery({
    queryKey: ['all tow companies', 'users', page, limit, filter, debouncedSearch],
    queryFn: async () => {
      const data = await queryTowCompanies({
        page,
        limit,
        ...filter,
        ...(self?.userType === 'tow-company-owner'
          ? { towCompanyId: self?.id }
          : self?.userType.includes('tow-company')
          ? { towCompanyId: self?.towCompanyId }
          : {}),
        ...(debouncedSearch ? { search: encodeURIComponent(debouncedSearch) } : {}),
      });

      return data; // Simulating API response
    },
  });

  const afterSubmit = () => {
    // refetch();

    setActive({});
  };

  return (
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
      <CreateParkingSpaceProvider />

      <CustomTable
        tableId="tow-companies-new-table"
        resizable={true}
        {...(self?.userType === 'admin'
          ? {
              filters: () => <UserFilter setSearch={setSearch} search={search} onFilterChange={setFilter} />,
              page: page,
              pageSize: limit,
              count: data?.totalResults || 0,
            }
          : {})}
        fields={towCompanyGroups(self?.userType as any)[0].fields}
        items={data?.results ?? []}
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
        openAllAccordion={self?.userType === 'tow-company-owner' || self?.userType === 'tow-company-manager'}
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
  );
}
