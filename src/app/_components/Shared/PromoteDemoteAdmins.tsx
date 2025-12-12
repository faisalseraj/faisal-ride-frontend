'use client';

import { Fragment, useMemo, useState } from 'react';

import ButtonComponent from '@/components/Buttons/Button';
import { ConfirmationDialog } from './Confirmation';
import { toaster } from '@/components/ui/toaster';
import { updateAdmin } from '@/app/_services/users.service';
import { useParams } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { useSelf } from '@/app/_hooks/useSelf';

export function PromoteDemoteAdmins({ adminId, isSuperAdmin }: { adminId: string; isSuperAdmin: boolean }) {
  const { self } = useSelf();
  const [promoteDemoteStatus, setPromoteDemoteStatus] = useState<any>({});
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);
  const params = useParams();
  const status = useMemo(() => {
    return isSuperAdmin ? 'Demote' : 'Promote';
  }, [isSuperAdmin]);

  const handlePromoteDemote = async () => {
    setIsLoading(true);
    try {
      await updateAdmin(adminId, { isSuperAdmin: !isSuperAdmin });
      toaster.create({
        title: 'Success',
        description: `Admin ${isSuperAdmin ? 'Demoted to Admin Role' : 'Promoted to Super Admin Role'} successfully`,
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
          onHide={() => {
            setPromoteDemoteStatus({});
          }}
          onConfirm={handlePromoteDemote}
          onReject={() => setPromoteDemoteStatus({})}
          title={status === 'Promote' ? 'Confirm User Promotion' : 'Confirm User Demotion'}
        >
          {status === 'Promote' ? (
            <>
              You are about to{' '}
              <span style={{ fontSize: '20px', fontWeight: 'bold', color: 'green' }}>
                PROMOTE TO SUPER ADMIN
              </span>
              .
              <br />
              <br />
              This user will receive full system control across the platform.
              <br />
              Please make sure they understand the responsibilities associated with this role.
            </>
          ) : (
            <>
              You are about to{' '}
              <span style={{ fontSize: '20px', fontWeight: 'bold', color: 'red' }}>
                REVOKE SUPER ADMIN RIGHTS
              </span>
              .
              <br />
              <br />
              This will strip the user of their super admin powers and restrict
              access to elevated features.
              <br />
              Only proceed if you're certain this change is required.
            </>
          )}
        </ConfirmationDialog>
      )}

      <ButtonComponent
        bg={isSuperAdmin ? 'red.600' : 'green.600'}
        onClick={() => {
          setPromoteDemoteStatus({
            id: adminId,
          });
        }}
        textTransform={'capitalize'}
      >
        {isSuperAdmin ? 'Demote' : 'Promote'}
      </ButtonComponent>
    </Fragment>
  );
}
