'use client';

import { Fragment, useState } from 'react';

import { CustomTable } from './Table';
import { EmployeesTable } from './EmployeesTable';
import { IUserType } from '@/app/_types';
import { queryTowCompanies } from '@/app/_services/tow-company.service';
import { towCompanyGroups } from '../constants/TableFields';
import { useQuery } from '@tanstack/react-query';
import { useSelf } from '@/app/_hooks/useSelf';

export function TowCompaniesTable() {
  const { self } = useSelf();
  const [page, setPage] = useState(1);

  const [limit, setLimit] = useState(10);

  const handlePageChange = (page: number) => {
    setPage(page);
  };

  const handlelimitChange = (limit: number) => {
    setLimit(limit);
  };

  const { data, isLoading } = useQuery({
    queryKey: ['all tow companies', 'users', page, limit],
    queryFn: async () => {
      const data = await queryTowCompanies({
        page,
        limit,
      });

      return data; // Simulating API response
    },
  });

  return (
    <Fragment>
      <CustomTable
        tableId="my-tow-company-table"
        resizable={true}
        fields={towCompanyGroups(self?.userType as IUserType)[0].fields}
        items={data?.results ?? []}
        page={page}
        pageSize={limit}
        count={data?.totalResults || 0}
        onPageChange={handlePageChange}
        isLoading={isLoading}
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
          );        }}
        onPageSizeChange={handlelimitChange}
      />
    </Fragment>
  );
}
