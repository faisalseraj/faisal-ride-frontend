'use client';

import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { Fragment, useState } from 'react';
import { IconButton, Text } from '@chakra-ui/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import ButtonComponent from '@/components/Buttons/Button';
import { Mail } from 'lucide-react';
import { Tooltip } from '@/components/ui/tooltip';
import { resendverificationLink } from '@/app/_services/company.service';
import { toaster } from '@/components/ui/toaster';
import { useColorModeValue } from '@/components/ui/color-mode';

export const ResendVerificationLink = ({ userId, isVerified }: { userId: string; isVerified: boolean }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  // Theme-aware colors
  const verifiedColor = useColorModeValue('green.600', 'green.400');
  const unverifiedColor = useColorModeValue('red.600', 'red.400');
  const verifiedIconColor = useColorModeValue('green', 'green');
  const unverifiedIconColor = useColorModeValue('red', 'red');
  const dialogTextColor = useColorModeValue('gray.600', 'gray.400');
  
  const onSubmit = async () => {
    await handleCompany();
    setIsOpen(false);
  };
  const queryClient = useQueryClient();
  const { mutateAsync: handleCompany, isPending } = useMutation({
    mutationFn: async () => {
      return await resendverificationLink({ userId });
    },
    onSuccess: (res: any) => {
      toaster.create({
        title: 'Success',
        description: res?.message,
        type: 'success',
        duration: 10000,
      });
      // queryClient.invalidateQueries({
      //   predicate: ({ queryKey }) => {
      //     return queryKey[0] === 'all companies';
      //   },
      // });
    },
    onError: (error) => {
      toaster.create({
        title: 'Error',
        description: error?.message,
        type: 'error',
        duration: 10000,
      });
      console.error('Failed to add Cos');
    },
  });

  return (
    <Fragment>
      <Tooltip
        content={isVerified ? 'The user has verified their account successfully' : 'Resend Verification email to the user'}
      >
        <IconButton
          size={'xl'}
          ml={2}
          // className="gradient-btn"
          // bg="blue.500 !important"
          onClick={() => {
            if (!isVerified) setIsOpen(true);
          }}
          loading={isPending}
        >
          {isVerified ? (
            <Text as="span" color={verifiedColor}>
              Yes
            </Text>
          ) : (
            <Text as="span" color={unverifiedColor}>
              No
            </Text>
          )}
          <Mail color={isVerified ? verifiedIconColor : unverifiedIconColor} />
        </IconButton>
      </Tooltip>
      {isOpen && (
        <DialogComponent
          size="sm"
          isOpen={isOpen}
          onOpenChange={() => {
            if (isPending) return;

            setIsOpen(!isOpen);
          }}
          title={`Resend Verification Link`}
        >
          <Text as="p" fontSize="md" color={dialogTextColor} className="block mt-4" textAlign="center">
            <strong>Important Note:</strong> Before resending the verification link, please ask the user to check their spam
            folder or if they have any filters set up in their email client. If they have not received the verification email
            or the link has expired, then you can resend the verification link to them.
          </Text>

          <MainFooter mt={8}>
            <ButtonComponent
              w="100%"
              className="gradient-btn"
              bg="blue.500 !important"
              onClick={onSubmit}
              disabled={isPending}
            >
              {isPending ? 'Sending...' : 'Resend Verification Link'}
            </ButtonComponent>
          </MainFooter>
        </DialogComponent>
      )}
    </Fragment>
  );
};
