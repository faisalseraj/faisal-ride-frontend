'use client';

import { Fragment, useState } from 'react';
import { HStack, IconButton } from '@chakra-ui/react';

import { AddUpdateAdmin } from './AddUpdateAdmin';
import { Admins } from '../constants/TableFields';
import ButtonComponent from '@/components/Buttons/Button';
import { CustomTable } from './Table';
import { Edit } from 'lucide-react';
import { PromoteDemoteAdmins } from './PromoteDemoteAdmins';
import { queryAdmins } from '@/app/_services/users.service';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useSelf } from '@/app/_hooks/useSelf';

export function AdminsPage() {
  const [page, setPage] = useState(1);
  const { self } = useSelf();
  const [limit, setLimit] = useState(10);
  const params = useParams();
  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState<any>(undefined);

  const {
    data: dataFromAPI,
    isLoading,
    refetch,
    error,
  } = useQuery({
    queryKey: ['all admins', 'users'],
    queryFn: async () => {
      const data = await queryAdmins();

      return data; // Simulating API response
    },
    enabled: self?.userType === 'admin' && self?.isSuperAdmin,
  });

  const afterSubmit = () => {
    refetch();
    setActive(undefined);
    setIsOpen(false);
  };

  return (
    <Fragment>
      {isOpen ? <AddUpdateAdmin afterSubmit={afterSubmit} {...(active?._id ? { user: active } : {})} /> : null}
      <ButtonComponent my={4} float={'right'} onClick={() => setIsOpen(true)}>
        Add new admin
      </ButtonComponent>
      <CustomTable
        tableId="admins-page-table"
        resizable={true}
        fields={Admins[0].fields}
        items={dataFromAPI?.allAdmins ?? []}
        isLoading={isLoading}
        action={(data: any) => {
          return (
            <HStack>
              <IconButton
                onClick={() => {
                  setActive({
                    ...data,
                    type: 'edit',
                    userType: params.type as any,
                  });
                  setIsOpen(true);
                }}
              >
                <Edit size="sm" />
              </IconButton>
              <PromoteDemoteAdmins adminId={data.id} isSuperAdmin={data.isSuperAdmin} />
              {/* {self?.userType?.includes('renter') || self?.userType?.includes('employee') ? null : (
                <PromoteDemoteUsers data={data} />
              )} */}
            </HStack>
          );
        }}
      />
    </Fragment>
  );
}
