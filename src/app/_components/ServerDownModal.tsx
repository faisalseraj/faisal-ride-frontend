'use client';

import { AlertTriangle, RefreshCw, WifiOff } from 'lucide-react';
import { Box, HStack, Icon, Spinner, Stack, Text, VStack, useBreakpointValue } from '@chakra-ui/react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { useEffect, useState } from 'react';

import ButtonComponent from '@/components/Buttons/Button';
import { ButtonGroup } from '@chakra-ui/react';

interface ServerDownModalProps {
  isOpen: boolean;
  onRetry: () => void;
  onDismiss: () => void;
  isRetrying?: boolean;
}

export function ServerDownModal({ isOpen, onRetry, onDismiss, isRetrying = false }: ServerDownModalProps) {
  const [retryCount, setRetryCount] = useState(0);
  const [autoRetryIn, setAutoRetryIn] = useState(0);
  const [isAutoRetrying, setIsAutoRetrying] = useState(false);

  const isMobile = useBreakpointValue({ base: true, md: false });

  // Auto-retry logic
  useEffect(() => {
    if (isOpen && !isRetrying) {
      setAutoRetryIn(30); // 30 seconds countdown
      setIsAutoRetrying(true);

      const countdown = setInterval(() => {
        setAutoRetryIn((prev) => {
          if (prev <= 1) {
            clearInterval(countdown);
            setIsAutoRetrying(false);
            onRetry();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(countdown);
    }
  }, [isOpen, isRetrying, onRetry]);

  const handleRetry = () => {
    setRetryCount((prev) => prev + 1);
    onRetry();
  };

  const handleDismiss = () => {
    setRetryCount(0);
    setAutoRetryIn(0);
    setIsAutoRetrying(false);
    onDismiss();
  };

  return (
    <DialogComponent
      isOpen={isOpen}
      onOpenChange={() => {
        if (isRetrying) return;
        handleDismiss();
      }}
      title="Server Under Maintenance"
      size={isMobile ? 'sm' : 'md'}
    >
      <VStack gap={4} align="stretch">
        <Stack justify="center" align="center" py={4}>
          <Icon as={AlertTriangle} w={12} h={12} color="orange.500" mb={4} />
          <Text fontSize="lg" fontWeight="semibold" color="gray.700" mb={2}>
            We're working on something great!
          </Text>
          <Text fontSize="md" color="gray.600" lineHeight="1.6">
            Our servers are currently under development and maintenance. Please wait a moment while we get everything back
            online.
          </Text>
        </Stack>

        {retryCount > 0 && (
          <Box bg="blue.50" p={3} borderRadius="md" borderLeft="4px solid" borderLeftColor="blue.400">
            <Text fontSize="sm" color="blue.700">
              <strong>Attempt {retryCount}:</strong> We're trying to reconnect...
            </Text>
          </Box>
        )}

        {isAutoRetrying && (
          <Box bg="green.50" p={3} borderRadius="md" borderLeft="4px solid" borderLeftColor="green.400" textAlign="center">
            <HStack justify="center" gap={2}>
              <Spinner size="sm" color="green.500" />
              <Text fontSize="sm" color="green.700">
                Auto-retrying in {autoRetryIn} seconds...
              </Text>
            </HStack>
          </Box>
        )}

        <Box bg="gray.50" p={4} borderRadius="md" textAlign="center">
          <Text fontSize="sm" color="gray.600" mb={2}>
            <strong>What's happening?</strong>
          </Text>
          <Text fontSize="xs" color="gray.500" lineHeight="1.5">
            • Server maintenance and updates
            <br />
            • Database optimization
            <br />
            • New features being deployed
            <br />• Performance improvements
          </Text>
        </Box>
      </VStack>

      <MainFooter>
        <ButtonGroup gap={3} w="full">
          <ButtonComponent
            variant="secondary"
            onClick={handleDismiss}
            flex={1}
            size={isMobile ? 'sm' : 'md'}
            disabled={isRetrying}
          >
            Check Later
          </ButtonComponent>
          <ButtonComponent
            className="gradient-btn"
            bg="orange.500 !important"
            onClick={handleRetry}
            flex={1}
            size={isMobile ? 'sm' : 'md'}
            isLoading={isRetrying}
            loadingText="Checking..."
          >
            {!isRetrying ? <Icon as={RefreshCw} w={4} h={4} /> : undefined}
            {isRetrying ? 'Checking...' : 'Try Again'}
          </ButtonComponent>
        </ButtonGroup>
      </MainFooter>
    </DialogComponent>
  );
}
