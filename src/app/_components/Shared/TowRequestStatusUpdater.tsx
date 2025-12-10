'use client';

import { Alert, HStack, Spacer } from '@chakra-ui/react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';

import ButtonComponent from '@/components/Buttons/Button';
import { ChargesStep } from '../Forms/steps';
import { ConfirmationDialog } from './Confirmation';
import DialogComponent from '@/components/Modal/DialogComponent';
import { IJurisdiction } from '@/app/_services/jurisdiction.service';
import { toaster } from '@/components/ui/toaster';
import { updateTowRequestStatus } from '@/app/_services/tow-requests.service';
import { useSelf } from '@/app/_hooks/useSelf';

type OperatorAction = 'accept' | 'reject' | 'cancel' | 'start' | 'complete';

const ACTION_TO_STATUS: Record<OperatorAction, string> = {
  accept: 'ACCEPTED',
  start: 'IN_PROGRESS',
  complete: 'COMPLETED',
  cancel: 'CANCELLED',
  reject: 'REJECTED',
};

// Which operator actions are available from each current status
// Note: 'start' action is removed from ACCEPTED status because status transitions to IN_PROGRESS
// automatically when user clicks "Vehicle Picked Up" button
const ACTIONS_BY_STATUS: Record<string, OperatorAction[]> = {
  // Operator receives only ASSIGNED jobs
  PENDING_ASSIGNMENT: ['cancel'],
  PENDING_PSP_APPROVAL: ['cancel'],
  ASSIGNED: ['accept', 'reject', 'cancel'],
  ACCEPTED: ['start'],
  IN_PROGRESS: ['complete'],
  // COMPLETED / CANCELLED / REJECTED → no further actions
};

const ACTION_UI: Record<
  OperatorAction,
  { label: string; color: string; confirmTitle: string; confirmText: string; body: React.ReactNode }
> = {
  accept: {
    label: 'Accept',
    color: 'green.500',
    confirmTitle: 'Accept Tow Request',
    confirmText: 'Yes, Accept',
    body: (
      <>
        You are about to <strong>accept</strong> this tow request.
        <br />
        <br />
        Once accepted:
        <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
          <li>
            The job will move to <strong>Waiting</strong>.
          </li>
          <li>You confirm you are available to handle this tow.</li>
          <li>Dispatch will expect you to update progress once you begin.</li>
        </ul>
      </>
    ),
  },
  reject: {
    label: 'Reject',
    color: 'red.500',
    confirmTitle: 'Reject Tow Request',
    confirmText: 'Yes, Reject',
    body: (
      <>
        You are about to <strong>reject</strong> this tow request.
        <br />
        <br />
        By rejecting:
        <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
          <li>The job will return to dispatch for reassignment.</li>
          <li>You will not be responsible for this request anymore.</li>
          <li>Reject only if you cannot perform the tow (e.g., unavailable, truck issue).</li>
        </ul>
      </>
    ),
  },
  cancel: {
    label: 'Cancel',
    color: 'orange.500',
    confirmTitle: 'Cancel Tow Request',
    confirmText: 'Yes, Cancel',
    body: (
      <>
        You are about to <strong>cancel</strong> this tow request.
        <br />
        <br />
        Cancelling means:
        <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
          <li>
            The request will be marked as <strong>Cancelled</strong>.
          </li>
          <li>This should only be used if the tow is no longer needed or was created by mistake.</li>
          <li>Inform dispatch if cancellation is due to external issues (e.g., vehicle already moved).</li>
          <li>
            <strong>As a manager/owner, you can cancel this request at any time.</strong>
          </li>
        </ul>
      </>
    ),
  },
  start: {
    label: 'Start',
    color: 'blue.500',
    confirmTitle: 'Start Tow',
    confirmText: 'Yes, Start',
    body: (
      <>
        You are about to <strong>start</strong> this tow.
        <br />
        <br />
        When you start:
        <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
          <li>
            The job status will move to <strong>In Progress</strong>.
          </li>
          <li>Ensure you have all details and the vehicle is ready for pickup.</li>
          <li>Dispatch and requester may track the tow from this point.</li>
        </ul>
      </>
    ),
  },
  complete: {
    label: 'Complete',
    color: 'green.600',
    confirmTitle: 'Complete Tow',
    confirmText: 'Yes, Complete',
    body: (
      <>
        You are about to mark this tow as <strong>Completed</strong>.
        <br />
        <br />
        Completing means:
        <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
          <li>The job will be closed and recorded as finished.</li>
          <li>Confirm the vehicle was dropped off at the correct location.</li>
          <li>Make sure paperwork and charges are finalized before confirming.</li>
        </ul>
      </>
    ),
  },
};

export function TowRequestStatusUpdater({
  towRequestId,
  currentStatus,
  assigneeId,
  currentUserId,
  onClose,
  vin,
  destination,
  isVehiclePickedUp,
  onSubmitJurisdiction,
  jurisdiction,
  towType,
}: {
  towRequestId: string;
  vin: string;
  currentStatus: string;
  assigneeId?: string | null; // who it's assigned to
  currentUserId?: string | null; // current operator id (optional guard)
  onClose?: () => void;
  destination?: any;
  isVehiclePickedUp?: boolean;
  onSubmitJurisdiction?: (data?: any) => void;
  jurisdiction?: IJurisdiction;
  towType?: string;
}) {
  const defaultStatus = useSearchParams().get('status');
  const queryClient = useQueryClient();
  const [pendingAction, setPendingAction] = useState<OperatorAction | null>(null);
  const { push } = useRouter();
  const [isOpenJurisdiction, setIsOpenJurisdiction] = useState(false);

  const { self } = useSelf();
  // Optional guard: only render for the assigned operator (if both ids are provided)
  // Exception: tow managers and owners can always operate
  const canOperate = useMemo(() => {
    // Tow managers and owners can always operate
    if (self?.userType === 'tow-company-manager' || self?.userType === 'tow-company-owner') {
      return true;
    }

    // For other users, check if they're the assigned operator
    if (assigneeId && currentUserId) {
      const isAssigned = assigneeId === currentUserId;
      return isAssigned;
    }

    return true;
  }, [assigneeId, currentUserId, self?.userType]);

  const availableActions = useMemo<OperatorAction[]>(() => {
    const actions = ACTIONS_BY_STATUS[currentStatus] ?? [];

    // Disable start action if VIN is not uploaded
    // if (currentStatus === 'ACCEPTED' && !vin && self?.userType !== 'tow-company-manager' && self?.userType !== 'tow-company-owner') {
    //   alert('VIN is not uploaded');
    //   const filteredActions = actions.filter(action => action !== 'start');
    //   return filteredActions;
    // }

    // Add cancel action for tow managers and owners at any time
    // if (self?.userType === 'tow-company-manager' || self?.userType === 'tow-company-owner') {
    //   return ['cancel'];
    // }

    return actions;
  }, [currentStatus, vin, self?.userType, canOperate]);

  const { mutateAsync: doUpdate, isPending } = useMutation({
    mutationFn: (nextStatus: string) => updateTowRequestStatus({ towRequestId, status: nextStatus }),
    onSuccess: () => {
      toaster.create({
        title: 'Success',
        description: 'Tow request status updated successfully.',
        type: 'success',
        duration: 8000,
      });

      queryClient.invalidateQueries({
        predicate: ({ queryKey }) => queryKey[0] === 'all tow requests' || queryKey[1] === towRequestId,
      });
      setPendingAction(null);
      onClose?.();
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error',
        description: error?.message,
        type: 'error',
        duration: 8000,
      });
    },
  });

  const openConfirm = useCallback((action: OperatorAction) => {
    setPendingAction(action);
  }, []);

  const handleConfirm = useCallback(() => {
    if (!pendingAction) return;
    const nextStatus = ACTION_TO_STATUS[pendingAction];
    // Skip jurisdiction modal if towType is 'Consent'
    if (nextStatus === 'COMPLETED' && onSubmitJurisdiction && !jurisdiction?.name) {
      setIsOpenJurisdiction(true);
      return;
    }
    doUpdate(nextStatus);
    if (nextStatus === 'CANCELLED') {
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) => queryKey[0] === 'all tow requests' || queryKey[1] === towRequestId,
      });
      push('/tow-requests');
    }
  }, [pendingAction, doUpdate, onSubmitJurisdiction, jurisdiction?.name, setIsOpenJurisdiction, towType]);

  const handleHide = useCallback(() => setPendingAction(null), []);

  const handleSubmitJurisdiction = useCallback(
    (data: any) => {
      onSubmitJurisdiction?.(data);
      setIsOpenJurisdiction(false);
      const nextStatus = ACTION_TO_STATUS[pendingAction as OperatorAction];
      doUpdate(nextStatus);
    },
    [onSubmitJurisdiction, setIsOpenJurisdiction]
  );
  useEffect(() => {
    if (defaultStatus === 'CANCEL' && currentStatus === 'PENDING_PSP_APPROVAL') {
      // doUpdate('CANCELLED')
      openConfirm('cancel');
    }
  }, [currentStatus, defaultStatus]);

  if (!canOperate || availableActions.length === 0) return null;
  return (
    <>
      {isOpenJurisdiction && (
        <DialogComponent
          size="xl"
          title="Charges"
          isOpen={isOpenJurisdiction}
          onOpenChange={() => setIsOpenJurisdiction(false)}
        >
          {towType === 'Consent' && (
            <Alert.Root
              status="info"
              variant="subtle"
              flexDirection="column"
              alignItems="stretch"
              justifyContent="stretch"
              borderRadius="md"
              padding={4}
              mb={4}
            >
              <Alert.Indicator />
              <Alert.Title fontSize="lg" fontWeight="bold">
                Jurisdiction Required
              </Alert.Title>
              <Spacer />
              <Alert.Description fontSize="sm">
                We were unable to determine the jurisdiction for this tow request. Please select the jurisdiction manually.
              </Alert.Description>
            </Alert.Root>
          )}

          <ChargesStep isInModal={true} onSubmit={handleSubmitJurisdiction} />
        </DialogComponent>
      )}
      {currentStatus === 'ACCEPTED' && !vin && isVehiclePickedUp && (
        <Alert.Root
          status="info"
          variant="subtle"
          flexDirection="column"
          alignItems="stretch"
          justifyContent="stretch"
          borderRadius="md"
          padding={4}
          mb={4}
        >
          <Alert.Indicator />
          <Alert.Title fontSize="lg" fontWeight="bold">
            VIN Required
          </Alert.Title>
          <Spacer />
          <Alert.Description fontSize="sm">
            You must upload the vehicle’s VIN number before you can start the tow request.
          </Alert.Description>
        </Alert.Root>
      )}

      <HStack
        gap={{ base: 2, md: 3 }}
        justify={{ base: 'center', md: 'flex-end' }}
        flexWrap="wrap"
        direction={{ base: 'column', sm: 'row' }}
        w="100%"
      >
        {availableActions.map((action) => {
          const ui = ACTION_UI[action];
          return (
            <ButtonComponent
              w={{ base: '100%', md: 'auto' }}
              minW={{ base: '120px', sm: 'auto' }}
              fontSize={{ base: 'sm', md: 'md' }}
              py={{ base: 3, md: 4 }}
              key={action}
              bg={`${ui.color} !important`}
              onClick={() => openConfirm(action)}
              disabled={
                (action === 'start' && ((!vin && isVehiclePickedUp) || !destination?.lat || !destination?.lng)) ||
                (action === 'complete' && (!vin || !isVehiclePickedUp))
              }
            >
              {ui.label}
            </ButtonComponent>
          );
        })}
      </HStack>

      {pendingAction && (
        <ConfirmationDialog
          confirmText={ACTION_UI[pendingAction].confirmText}
          rejectText="Cancel"
          isLoading={isPending}
          onHide={handleHide}
          onConfirm={handleConfirm}
          onReject={handleHide}
          title={ACTION_UI[pendingAction].confirmTitle}
        >
          {ACTION_UI[pendingAction].body}
        </ConfirmationDialog>
      )}
    </>
  );
}
