'use client';

import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { AssignTowToOperator } from '../../Shared/AssignTowToOperator';
import ButtonComponent from '@/components/Buttons/Button';
import ReassignTowRequest from '../../Shared/ReassignTowRequest';
import { Stack } from '@chakra-ui/react';
import { assignTowToSelf } from '@/app/_services/tow-requests.service';
import { toaster } from '@/components/ui/toaster';
import { useFormContext } from 'react-hook-form';
import { useGetTowRequestById } from '@/app/_hooks/useGetTowRequestById';
import { useParams } from 'next/navigation';
import { useSelf } from '@/app/_hooks/useSelf';

export const AssignTowToOperatorStep = React.memo(() => {
  const [isOpenTowOperatorView, setIsOpenTowOperatorView] = useState(false);
  const [isReassignOpen, setIsReassignOpen] = useState(false);

  const { watch, setValue } = useFormContext();
  const queryClient = useQueryClient();

  const id = useParams()['towRequestId'] as string;
  const { towRequest } = useGetTowRequestById(id === 'new' ? undefined : id!);

  const { self } = useSelf();

  // Self-assignment mutation
  const selfAssignMutation = useMutation({
    mutationFn: assignTowToSelf,
    onSuccess: () => {
      toaster.create({
        title: 'Success',
        description: 'Tow request assigned to yourself successfully!',
        type: 'success',
        duration: 10000,
      });
      // Invalidate and refetch tow request data
      queryClient.invalidateQueries({ queryKey: ['towRequest', id] });
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error',
        description: error?.message || 'Failed to assign tow request to yourself',
        type: 'error',
        duration: 10000,
      });
    },
  });

  const handleSelfAssign = () => {
    if (id && id !== 'new') {
      selfAssignMutation.mutate(id);
    }
  };

  return (
    <>
      {(self?.userType === 'tow-company-manager' || self?.userType === 'tow-company-owner') &&
      id !== 'new' &&
      !towRequest?.assignedTo ? (
        <Stack direction={{ base: 'column', md: 'row' }} gap={3} align="stretch" mb={{ md: 4, base: 0 }}>
          <ButtonComponent
            key={`assign-tow-button`}
            width={{ md: '300px', base: '100%' }}
            onClick={() => setIsOpenTowOperatorView(true)}
          >
            Assign Tow to Operator
          </ButtonComponent>

          <ButtonComponent
            key={`assign-tow-self-button`}
            width={{ md: '300px', base: '100%' }}
            bg="blue.500 !important"
            color="white"
            variant="secondary"
            isLoading={selfAssignMutation.isPending}
            onClick={handleSelfAssign}
          >
            Assign to Myself
          </ButtonComponent>
        </Stack>
      ) : null}

      {self?.userType === 'tow-company-manager' &&
      id !== 'new' &&
      towRequest?.assignedTo &&
      towRequest?.status === 'ASSIGNED' ? (
        <ButtonComponent
          variant="secondary"
          key={`reassign-tow-button`}
          width={{ md: '300px', base: '100%' }}
          onClick={() => setIsReassignOpen(true)}
        >
          Reassign to Different Operator
        </ButtonComponent>
      ) : null}
      {isOpenTowOperatorView && (
        <AssignTowToOperator
          onClose={() => {
            setIsOpenTowOperatorView(false);
          }}
          towRequest={towRequest!}
          onSuccess={() => setIsOpenTowOperatorView(false)}
          onDestinationRequired={() => {
            setIsOpenTowOperatorView(false);
            // Open destination popup after assignment
            // setTimeout(() => {
            //   setIsOpen(true);
            // }, 500);
          }}
        />
      )}

      {isReassignOpen && (
        <ReassignTowRequest
          isOpen={isReassignOpen}
          onClose={() => setIsReassignOpen(false)}
          towRequest={towRequest!}
          onSuccess={() => {
            setIsReassignOpen(false);
          }}
        />
      )}

      {/* VSF Map Modal for PPI tow types */}
    </>
  );
});
