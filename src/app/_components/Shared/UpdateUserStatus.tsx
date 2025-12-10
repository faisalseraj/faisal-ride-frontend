'use client';

import { Archive, Suspend, UnArchive, UnSuspend } from '@/app/_icons/UserIcons';
import { Box, IconButton, Text } from '@chakra-ui/react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { Fragment, useState } from 'react';
import { Info, Mail } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import ButtonComponent from '@/components/Buttons/Button';
import { Tooltip } from '@/components/ui/tooltip';
import { toaster } from '@/components/ui/toaster';
import { updateUserStatus } from '@/app/_services/company.service';
import { useColorModeValue } from '@/components/ui/color-mode';

const getButtonLabel = (toUpdate: any) => {
  if (toUpdate?.isSuspended === false) return <UnSuspend />;
  if (toUpdate?.isArchived === false) return <UnArchive />;
  if (toUpdate?.isSuspended === true) return <Suspend />;
  if (toUpdate?.isArchived === true) return <Archive />;
  return <Mail />;
};

const getTitle = (toUpdate: any) => {
  if (toUpdate?.isSuspended === false) return 'Enable User';
  if (toUpdate?.isArchived === false) return 'Reactivate User';
  if (toUpdate?.isSuspended === true) return 'Suspend User';
  if (toUpdate?.isArchived === true) return 'Archive User';
  return '';
};

const getDialogContent = (toUpdate: any) => {
  if (toUpdate?.isSuspended === false)
    return (
      <>
        Unsuspending the user will allow the user to log in to their account. Also, their sub-users (employees) will also be
        able to log in to their accounts.
        <br />
        <br />
        <b>Note:</b> You can use this same functionality to suspend the user in the future.
      </>
    );
  if (toUpdate?.isArchived === false)
    return (
      <>
        Unarchiving the user will allow the user to log in to their account. Also, their sub-users (employees) will also be
        able to log in to their accounts.
        <br />
        <br />
        <b>Note:</b> You can use this same functionality to archive the user in the future.
      </>
    );
  if (toUpdate?.isSuspended === true)
    return (
      <>
        Suspending the user will restrict the user from logging in to their account. Also, their sub-users (employees) will
        also not be able to log in to their accounts.
        <br />
        <br />
        <b>Note:</b> You can use this same functionality to unsuspend the user in the future.
      </>
    );
  if (toUpdate?.isArchived === true)
    return (
      <>
        Archiving the user will restrict the user from logging in to their account. Also, their sub-users (employees) will
        also not be able to log in to their accounts.
        <br />
        <br />
        <b>Note:</b> You can use this same functionality to unarchive the user in the future.
      </>
    );
  return null;
};
export const UpdateUserStatus = ({
  userId,
  data,
  toUpdate,
  reasonField,
  mainData,
}: {
  userId: string;
  data: any;
  reasonField: string;
  mainData?: any;
  toUpdate: { isSuspended?: boolean; isArchived?: boolean };
}) => {
  const [isOpen, setIsOpen] = useState(false);
  
  // Theme-aware colors
  const dialogTextColor = useColorModeValue('gray.600', 'gray.400');
  const iconColor = useColorModeValue('gray.600', 'gray.400');
  
  const queryClient = useQueryClient();
  const { mutate: handleUserUpdateStatus, isPending } = useMutation({
    mutationFn: async () => updateUserStatus(userId, toUpdate),
    onSuccess: (res: any) => {
      toaster.create({
        title: 'Success',
        description: res?.message,
        type: 'success',
        duration: 10000,
      });
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) => queryKey[1] === 'users',
      });
      setIsOpen(false);
    },
    onError: (error) => {
      toaster.create({
        title: 'Error',
        description: error?.message,
        type: 'error',
        duration: 10000,
      });
      console.error('Failed to update user status');
    },
  });
  const isSuspended =
    reasonField === 'suspendReason' && ((data?.isSuspended && data?.suspendReason) || mainData?.isSuspended);

  const isArchived = reasonField === 'archiveReason' && ((data?.isArchived && data?.archiveReason) || mainData?.isArchived);

  return (
    <Fragment>
      <Tooltip content={data?.[reasonField] || getTitle(toUpdate)}>
        {isSuspended || isArchived ? (
          <Box as="span" ml={2}>
              <Info fontSize={'20px'} display="inline-block" color={iconColor} />
          </Box>
        ) : (
          <IconButton
            px={2}
            mx={2}
            size={'xs'}
            onClick={() => setIsOpen(true)}
            loading={isPending}
            // bg="red.500"
            color={'white'}
          >
            {getButtonLabel(toUpdate)}
          </IconButton>
        )}
      </Tooltip>
      {isOpen && (
        <DialogComponent
          size="sm"
          isOpen={isOpen}
          onOpenChange={() => {
            if (isPending) return;

            setIsOpen(!isOpen);
          }}
          title={getTitle(toUpdate)}
        >
          <Text as="p" fontSize="md" color={dialogTextColor} className="block mt-4" textAlign="justify">
            {getDialogContent(toUpdate)}
          </Text>
          <MainFooter mt={8}>
            <ButtonComponent
              w="100%"
              className="gradient-btn"
              bg="blue.500 !important"
              onClick={() => handleUserUpdateStatus()}
              disabled={isPending}
            >
              {isPending ? 'Sending...' : getTitle(toUpdate)}
            </ButtonComponent>
          </MainFooter>
        </DialogComponent>
      )}
    </Fragment>
  );
};
