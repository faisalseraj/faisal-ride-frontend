'use client';

import { Fragment, useState } from 'react';

import { ApartmentComplexFilter } from '../Forms/Filters';
import { ApartmentComplexesTable } from './ApartmentComplexesTable';
import { ApartmentsTable } from './ApartmentsTable';
import { useDebounce } from '@/app/_utils/useDebounced';
import { useQueryApartmentComplexes } from '@/app/_hooks/useQueryApartmentComplexes';
import { useSelf } from '@/app/_hooks/useSelf';

export function ApartmentsTablePage() {
  const { self, selfLoading } = useSelf();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<any>({});
  const onPageChange = (page: number) => {
    setPage(page);
  };

  const onPageSizeChange = (limit: number) => {
    setLimit(limit);
  };

  const handleFilterChange = (fillters: any) => {
    setFilters(fillters);
  };

  const debouncedSearch = useDebounce(search, 500);
  const { data, isLoading } = useQueryApartmentComplexes(page, limit, debouncedSearch, filters);
  return (
    <Fragment>
      <ApartmentComplexesTable
        noCreateButton
        {...(self?.userType === 'admin' || self?.userType === 'apartment-complex-owner'
          ? {
              filters: () => (
                <ApartmentComplexFilter setSearch={setSearch} search={search} onFilterChange={handleFilterChange} />
              ),
              count: data?.results?.length,
              pageSize: limit,
            }
          : {})}
        data={data?.results ?? []}
        isLoading={isLoading || selfLoading}
        keyField="_id"
        userDetails={self}
        onPageSizeChange={onPageSizeChange}
        onPageChange={onPageChange}
        page={page}
        setPage={setPage}
      />
    </Fragment>
  );
}
