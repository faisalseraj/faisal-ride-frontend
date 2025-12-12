'use client';

import { CheckCircle, Square, Trash2 } from 'lucide-react';
import { Fragment, useState } from 'react';
import { HStack, Icon, IconButton } from '@chakra-ui/react';
import { X, XCircle } from 'lucide-react';
import { deleteUnapprovedUser, queryUnapprovedUsers } from '@/app/_services/new-user.service';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { ConfirmationDialog } from './Confirmation';
import { CustomTable } from './Table';
import { IUserType } from '@/app/_types';
import { NonApprovedUsers } from '../constants/TableFields';
import { toaster } from '@/components/ui/toaster';
import { useApproveRejectUser } from '@/app/_hooks/useNewUser';
import { useSelf } from '@/app/_hooks/useSelf';

export function UnApprovedUsers({ requestCreatedBy, userType }: { requestCreatedBy?: string; userType?: IUserType }) {
  const [page, setPage] = useState(1);
  const { self } = useSelf();

  const [limit, setLimit] = useState(10);
  // const params = useParams();
  const [activeId, setActiveId] = useState<string | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);
  const [_, setRedirectCount] = useState(-1);
  const queryClient = useQueryClient();

  const { approveRejectNewUser, isLoading: isLoad } = useApproveRejectUser(setRedirectCount);
  const handleDecision = (uid: string, decision: 'approved' | 'rejected', comments: string) => {
    approveRejectNewUser({
      uid,
      status: decision,
      comments,
    });
    // Replace this with your actual API logic
  };
  const handlePageChange = (page: number) => {
    setPage(page);
  };

  const handlelimitChange = (limit: number) => {
    setLimit(limit);
  };

  const { data: pendingApprovalPSP, isLoading: isL } = useQuery({
    queryKey: ['pending approval PSP ', 'users', page, limit, userType, requestCreatedBy],
    queryFn: async () => {
      const data = await queryUnapprovedUsers({
        page,
        limit,
        ...(self?.userType === 'admin' ? {} : { userType, requestCreatedBy }),
      });

      return data; // Simulating API response
    },
    enabled: self?.userType === 'admin' || ('parking-spaces-provider-owner' === userType && requestCreatedBy !== undefined),
  });

  const handleDelete = async () => {
    setIsLoading(true);
    try {
      await deleteUnapprovedUser(activeId);
      toaster.create({
        title: 'Success',
        description: 'License plate deleted successfully',
        type: 'success',
        duration: 10000,
      });
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) => {
          return queryKey[1] === 'users';
        },
      });
    } finally {
      setActiveId(undefined);
      setIsLoading(false);
    }
  };

  return (
    <Fragment>
      {activeId && (
        <ConfirmationDialog
          confirmText="Yes, Delete"
          rejectText="Cancel"
          isLoading={isLoading}
          onHide={() => setActiveId(undefined)}
          onConfirm={() => handleDelete()}
          onReject={() => setActiveId(undefined)}
          title="Delete Unapproved user"
        >
          Are you sure you want to permanently delete this user?
          <br />
          <br />
          Please note:
          <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
            <li>
              This action is <strong>irreversible</strong>
            </li>
            <li>The user will be removed </li>
            <li>You will need to re-add the user manually if needed later</li>
          </ul>
          <br />
          Double-check that this is the correct user before proceeding.
        </ConfirmationDialog>
      )}

      <CustomTable
        tableId="unapproved-users-table"
        resizable={true}
        {...(userType === 'parking-spaces-provider-owner'
          ? {
              header: 'Pending approval parking spaces providers (Unpaid)',
            }
          : {})}
        fields={NonApprovedUsers.fields}
        items={pendingApprovalPSP?.results ?? []}
        page={page}
        pageSize={limit}
        count={pendingApprovalPSP?.totalResults || 0}
        onPageChange={handlePageChange}
        isLoading={isL}
        action={(data: any) => {
          return (
            <HStack>
              {(self?.userType === 'tow-company-manager' || self?.userType === 'tow-company-owner') && (
                <IconButton
                  color="red"
                  _hover={{
                    bg: 'red.100',
                  }}
                  px="4"
                  onClick={() => {
                    setActiveId(data.id);
                  }}
                >
                  <Icon w={6} h={6} color="red.500">
                    {<Trash2 />}
                  </Icon>{' '}
                  Delete
                </IconButton>
              )}
              {self?.userType === 'admin' && (
                <>
                  <IconButton
                    color="green"
                    _hover={{
                      bg: 'green.100',
                    }}
                    px="4"
                    onClick={() => {
                      handleDecision(data.id, 'approved', '');
                    }}
                  >
                    <Icon w={6} h={6} color="green.500">
                      <CheckCircle />
                    </Icon>{' '}
                    Approve
                  </IconButton>

                  <IconButton
                    color="red"
                    _hover={{
                      bg: 'red.100',
                    }}
                    px="4"
                    onClick={() => {
                      handleDecision(data.id, 'approved', '');
                    }}
                  >
                    <Icon w={6} h={6} color="red.500">
                      <XCircle />
                    </Icon>{' '}
                    Reject
                  </IconButton>
                </>
              )}
            </HStack>
          );
        }}
        onPageSizeChange={handlelimitChange}
      />
    </Fragment>
  );
}
