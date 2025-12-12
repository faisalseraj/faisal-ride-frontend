'use client';

import { Fragment, useState } from 'react';

import { CustomTable } from './Table';
import { logFields } from '../constants/TableFields';
import { queryLogs } from '@/app/_services/logs.service';
import { useQuery } from '@tanstack/react-query';
import { useSelf } from '@/app/_hooks/useSelf';

export function LogsTable() {
  const [page, setPage] = useState(1);
  const [active, setActive] = useState(undefined);
  const { self } = useSelf();
  const [limit, setLimit] = useState(10);

  const handlePageChange = (page: number) => {
    setPage(page);
  };

  const handlelimitChange = (limit: number) => {
    setLimit(limit);
  };

  const {
    data: dataFromAPI,
    isLoading,
    refetch,
    error,
  } = useQuery({
    queryKey: ['all logs', 'logs', page, limit],
    queryFn: async () => {
      const data = await queryLogs({
        page,
        limit,
      });

      return data; // Simulating API response
    },
  });

  const afterSubmit = () => {
    refetch();
    setActive(undefined);
  };

  return (
    <Fragment>
      <CustomTable
        tableId="logs-table"
        resizable={true}
        fields={logFields('logs')[0].fields}
        items={dataFromAPI?.results ?? []}
        page={page}
        pageSize={limit}
        count={dataFromAPI?.totalResults || 0}
        onPageChange={handlePageChange}
        isLoading={isLoading}
       
        onPageSizeChange={handlelimitChange}
      />
    </Fragment>
  );
}
