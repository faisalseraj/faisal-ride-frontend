'use client';

import { Fragment, useMemo, useState } from 'react';

import { Box } from '@chakra-ui/react';
import ButtonComponent from '@/components/Buttons/Button';
import { ConfirmationDialog } from './Confirmation';
import InputComponent from '@/components/Inputs/CustomInputField';
import { promoteDemoteUser } from '@/app/_services/users.service';
import { toaster } from '@/components/ui/toaster';
import { useParams } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { useSelf } from '@/app/_hooks/useSelf';

export function PromoteDemoteUsers({ data, status: defaultStatus }: any) {
  const { self } = useSelf();
  const [promoteDemoteStatus, setPromoteDemoteStatus] = useState<any>({});
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);
  const params = useParams();
  const status = useMemo(() => {
    if (defaultStatus) return defaultStatus;
    if (params.type?.includes('employee')) return 'promote';
    return 'demote';
  }, [params, defaultStatus]);

  const handlePromoteDemote = async () => {
    setIsLoading(true);
    try {
      await promoteDemoteUser(promoteDemoteStatus.id, promoteDemoteStatus?.comments);
      toaster.create({
        title: 'Success',
        description: `User ${status} successfully`,
        type: 'success',
        duration: 10000,
      });
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) => {
          return queryKey[1] === 'users';
        },
      });
    } catch (e: any) {
      toaster.create({
        title: 'Error',
        description: `${e?.message}`,
        type: 'error',
        duration: 10000,
      });
    } finally {
      setPromoteDemoteStatus({});
      setIsLoading(false);
    }
  };

  return (
    <Fragment>
      {promoteDemoteStatus?.id && (
        <ConfirmationDialog
          confirmText="Yes, Proceed"
          rejectText="Cancel"
          isLoading={isLoading}
          onHide={() => setPromoteDemoteStatus({})}
          onConfirm={handlePromoteDemote}
          onReject={() => setPromoteDemoteStatus({})}
          title={status === 'promote' ? 'Confirm Role Promotion' : 'Confirm Role Demotion'}
        >
          {status === 'promote' ? (
            <>
              You’re about to <span style={{ fontSize: '20px', fontWeight: 'bold', color: 'green' }}>PROMOTE</span> this user
              to a manager role.
              <br />
              <br />
              <strong>Managers</strong> have full access to all administrative features and permissions — similar to an
              owner.
              <br />
              Please ensure this user is trusted and understands the responsibilities that come with this level of access.
            </>
          ) : (
            <>
              You’re about to <span style={{ fontSize: '20px', fontWeight: 'bold', color: 'red' }}>DEMOTE</span> this user to
              an employee role.
              <br />
              <br />
              <strong>Employees</strong> have limited access and will no longer be able to perform administrative actions.
              <br />
              This action will take effect immediately.
            </>
          )}

          {self?.userType?.includes('manager') && (
            <Box mt={6}>
              <InputComponent
                label="Comments (optional)"
                onChange={(e) =>
                  setPromoteDemoteStatus((prev: any) => ({
                    ...prev,
                    comments: e.target.value,
                  }))
                }
                placeholder="Add any notes or reasoning for this change"
                type="textarea"
                value={promoteDemoteStatus?.comments}
              />
            </Box>
          )}
        </ConfirmationDialog>
      )}

      <ButtonComponent
      size={'xs'}
        bg={status === 'promote' ? 'green.600' : 'red.600'}
        onClick={() => {
          setPromoteDemoteStatus({
            id: data._id,
          });
        }}
        textTransform={'capitalize'}
      >
        {status}
      </ButtonComponent>
    </Fragment>
  );
}
