// 'use client';

// import { Box, HStack, IconButton } from '@chakra-ui/react';
// import { Fragment, useState } from 'react';

// import { AddUpdateUser } from './AddUpdateUser';
// import ButtonComponent from '@/components/Buttons/Button';
// import { ConfirmationDialog } from './Confirmation';
// import { CustomTable } from './Table';
// import { EmployeeDetails } from '../constants/TableFields';
// import { Edit } from 'lucide-react';
// import { promoteDemoteUser } from '@/app/_services/users.service';
// import { toaster } from '@/components/ui/toaster';
// import { useQueryClient } from '@tanstack/react-query';

// export function EmployeesTable({
//   employees,

//   managers,
//   activeData,
//   header,
//   userType = 'apartment-complex-employee',
//   keyField = '_id',
//   mainData,
//   setUserType,
// }: any) {
//   const [isOpen, setIsOpen] = useState(false);
//   const [active, setActive] = useState<any>(undefined);
//   const [promoteDemoteStatus, setPromoteDemoteStatus] = useState<any>({});
//   const queryClient = useQueryClient();
//   const [isLoading, setIsLoading] = useState(false);
//   const handlePromoteDemote = async () => {
//     setIsLoading(true);
//     try {
//       await promoteDemoteUser(promoteDemoteStatus.id);
//       toaster.create({
//         title: 'Success',
//         description: `User ${promoteDemoteStatus.status} successfully`,
//         type: 'success',
//         duration: 10000,
//       });
//       queryClient.invalidateQueries({
//         predicate: ({ queryKey }) => {
//           return queryKey[1] === 'users';
//         },
//       });
//     } finally {
//       setPromoteDemoteStatus({});
//       setIsLoading(false);
//     }
//   };
//   const afterSubmit = () => {
//     // refetch();
//     setActive(undefined);
//     setIsOpen(false);
//   };

//   return (
//     <Fragment>

//     </Fragment>
//   );
// }

'use client';

import { Fragment, useState } from 'react';
import { HStack, IconButton } from '@chakra-ui/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { AddUpdateUser } from './AddUpdateUser';
import { CreateParkingSpaceProvider } from './CreateParkingSpaceProviderUnpaid';
import { CustomTable } from './Table';
import { Edit } from 'lucide-react';
import { EmployeeDetails } from '../constants/TableFields';
import { PromoteDemoteUsers } from './PromoteDemoteUsers';
import { USER_TYPE_ManagerAndEmployees } from '@/app/_types';
import { UnApprovedUsers } from './UnApprovedUsersTable';
import { queryEmployeesAndManagers } from '@/app/_services/users.service';
import { useDebounce } from '@/app/_utils/useDebounced';
import { useSelf } from '@/app/_hooks/useSelf';

export function EmployeesPage({ params, towCompanyId }: { params: any; towCompanyId?: string }) {
  const [page, setPage] = useState(1);
  const { self } = useSelf();
  const [limit, setLimit] = useState(10);
  const [filter, setFilter] = useState({});
  const [search, setSearch] = useState('');
  // const params = useParams();
  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState<any>(undefined);
  const queryClient = useQueryClient();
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
    queryKey: ['all companies', 'users', page, limit, filter, debouncedSearch, params, towCompanyId],
    queryFn: async () => {
      const data = await queryEmployeesAndManagers({
        page,
        limit,
        userType: params.type,
        ...filter,
        towCompanyId,
        ...(debouncedSearch ? { search: encodeURIComponent(debouncedSearch) } : {}),
      });

      return data; // Simulating API response
    },
    enabled: USER_TYPE_ManagerAndEmployees.includes(params.type as unknown as string),
  });

  const afterSubmit = () => {
    refetch();
    queryClient.invalidateQueries({
      predicate: ({ queryKey }) => {
        return queryKey[1] === 'users';
      },
    });
    setActive(undefined);
    setIsOpen(false);
  };

  return (
    <Fragment>
      {isOpen ? (
        <AddUpdateUser
          afterSubmit={afterSubmit}
          apartmentComplex={active?.apartmentComplex?._id}
          userType={active.userType}
          {...(active?._id ? { user: active } : {})}
          towCompanyId={active.towCompanyId}
          // setNewRecords={setNewRecords}
        />
      ) : null}
      {self?.userType === 'tow-company-manager' || self?.userType === 'tow-company-owner' ? (
        <CreateParkingSpaceProvider afterSubmit={afterSubmit} params={params} />
      ) : null}
      <CustomTable
        tableId="employees-page-table"
        resizable={true}
        {...(params?.type === 'parking-spaces-provider-owner'
          ? {
              header: 'Approved Parking spaces provider attached to this company',
            }
          : {})}
        fields={EmployeeDetails(params.type as any, true, { defaultKey: '_id' })[0].fields}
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
                    userType: params.type as any,
                  });
                  setIsOpen(true);
                }}
              >
                <Edit size="sm" />
              </IconButton>
              {self?.userType?.includes('renter') ||
              self?.userType?.includes('employee') ||
              params?.type === 'parking-spaces-provider-owner' ? null : (
                <PromoteDemoteUsers data={data} />
              )}
            </HStack>
          );
        }}
        onPageSizeChange={handlelimitChange}
      />
      {params?.type === 'parking-spaces-provider-owner' && (
        <UnApprovedUsers userType="parking-spaces-provider-owner" requestCreatedBy={self?.id!} />
      )}
    </Fragment>
  );
}
