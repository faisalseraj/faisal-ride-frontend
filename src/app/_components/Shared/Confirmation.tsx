import { Box, ButtonGroup } from '@chakra-ui/react';

import dynamic from 'next/dynamic';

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

const ButtonComponent = dynamic(() => import('@/components/Buttons/Button'), {
  loading: () => (
    <Box h="40px" w="200px" bg="gray.200" borderRadius="md" />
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
  isLoading: boolean;
  extraAction?: any;
  size?: 'sm' | 'md' | 'lg' | 'xs' | 'xl' | 'full';
}

export const ConfirmationDialog = ({
  onConfirm,
  onReject,
  title,
  onHide,
  children,
  confirmText,
  rejectText,
  isLoading,
  extraAction,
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
        <ButtonGroup>
          {rejectText && onReject && (
            <ButtonComponent
              mt={4}
              className="gradient-btn"
              bg="blue.500 !important"
              onClick={onReject}
              isLoading={isLoading}
            >
              {rejectText}
            </ButtonComponent>
          )}
          {confirmText && onConfirm && (
            <ButtonComponent
              mt={4}
              className="gradient-btn"
              bg="red.500 !important"
              onClick={onConfirm}
              isLoading={isLoading}
            >
              {confirmText}
            </ButtonComponent>
          )}
        </ButtonGroup>
      </MainFooter>
    </DialogComponent>
  );
};
