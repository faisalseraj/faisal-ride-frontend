

'use client';

import { Fragment, useState } from 'react';

import { ApartmentsTable } from './ApartmentsTable';
import { useDebounce } from '@/app/_utils/useDebounced';
import { useListApartments } from '@/app/_hooks/useApartmentComplexes';
import { useSelf } from '@/app/_hooks/useSelf';

export function ApartmentsTablePage() {
  const { self, selfLoading } = useSelf();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');

  const onPageChange = (page: number) => {
    setPage(page);
  };

  const onPageSizeChange = (limit: number) => {
    setLimit(limit);
  };

  const debouncedSearch= useDebounce(search, 500);
  const { data, isLoading } = useListApartments( debouncedSearch);
  return (
    <Fragment>
      <ApartmentsTable
        // filters={() => <ApartmentComplexFilter setSearch={setSearch} search={search} />}
        count={data?.apartments?.length}
        data={data?.apartments ?? []}
        apartmentComplex={data}
        isLoading={isLoading || selfLoading}
        pageSize={limit}
        // keyField="id"
        userDetails={self}
        onPageSizeChange={onPageSizeChange}
        onPageChange={onPageChange}
        page={page}
        setPage={setPage}
      />
    </Fragment>
  );
}
