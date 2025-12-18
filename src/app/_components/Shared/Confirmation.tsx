import React from 'react';
import { Box, Flex } from '@chakra-ui/react';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/button';

// Dynamic imports for better performance
const DialogComponent = dynamic(() => import('@/components/Modal/DialogComponent'), {
  loading: () => (
    <Box h="400px" w="600px" bg="gray.100" borderRadius="md" />
  ),
  ssr: false
});

const MainFooter = dynamic(() => import('@/components/Modal/DialogComponent').then(mod => ({ default: mod.MainFooter })), {
  loading: () => (
    <Box h="60px" w="600px" bg="gray.50" borderRadius="md" />
  ),
  ssr: false
});

interface ConfirmationProps {
  onConfirm?: () => void;
  onReject?: () => void;
  title: string;
  onHide: () => void;
  children: React.ReactNode;
  confirmText?: string;
  rejectText?: string;
  isLoading?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xs' | 'xl' | 'full';
}

export const ConfirmationDialog = ({
  onConfirm,
  onReject,
  title,
  onHide,
  children,
  confirmText = 'Confirm',
  rejectText = 'Cancel',
  isLoading = false,
  size = 'md',
}: ConfirmationProps) => {
  return (
    <DialogComponent
      size={size}
      isOpen={true}
      onOpenChange={() => {
        if (isLoading) return;

        onHide();
      }}
      title={title}
    >
      {children}
      <MainFooter>
        <Flex gap={3} justify="flex-end" w="100%">
          {rejectText && onReject && (
            <Button
              variant="ghost"
              colorPalette="gray"
              onClick={onReject}
              loading={isLoading}
              disabled={isLoading}
            >
              {rejectText}
            </Button>
          )}
          {confirmText && onConfirm && (
            <Button
              variant="solid"
              colorPalette="red"
              onClick={onConfirm}
              loading={isLoading}
              disabled={isLoading}
            >
              {confirmText}
            </Button>
          )}
        </Flex>
      </MainFooter>
    </DialogComponent>
  );
};
