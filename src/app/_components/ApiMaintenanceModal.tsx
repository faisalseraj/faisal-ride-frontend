'use client';

import { AlertTriangle, RefreshCw, Server, WifiOff } from 'lucide-react';
import { Box, HStack, Icon, Spinner, Text, VStack, useBreakpointValue } from '@chakra-ui/react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { useEffect, useState } from 'react';

import ButtonComponent from '@/components/Buttons/Button';
import { ButtonGroup } from '@chakra-ui/react';
import { useApiFailureContext } from '../_context/ApiFailureContext';

interface ApiMaintenanceModalProps {
  isOpen: boolean;
  onRetry: () => void;
  onDismiss: () => void;
  isRetrying?: boolean;
}

export function ApiMaintenanceModal({ isOpen, onRetry, onDismiss, isRetrying = false }: ApiMaintenanceModalProps) {
  const { failureCount, failureReasons, lastFailureTime } = useApiFailureContext();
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
      title="Backend Maintenance"
      size={isMobile ? 'sm' : 'md'}
    >
      <VStack gap={4} align="stretch">
        <Box textAlign="center" py={4}>
          <Icon as={Server} w={12} h={12} color="red.500" mb={4} />
          <Text fontSize="lg" fontWeight="semibold" color="gray.700" mb={2}>
            Backend Services Unavailable
          </Text>
          <Text fontSize="md" color="gray.600" lineHeight="1.6">
            Our backend services are currently experiencing issues. We're working to restore full functionality.
          </Text>
        </Box>

        {failureCount > 0 && (
          <Box bg="red.50" p={3} borderRadius="md" borderLeft="4px solid" borderLeftColor="red.400">
            <Text fontSize="sm" color="red.700" mb={2}>
              <strong>API Failures Detected:</strong> {failureCount} consecutive failures
            </Text>
            {lastFailureTime && (
              <Text fontSize="xs" color="red.600">
                Last failure: {lastFailureTime.toLocaleTimeString()}
              </Text>
            )}
          </Box>
        )}

        {retryCount > 0 && (
          <Box bg="blue.50" p={3} borderRadius="md" borderLeft="4px solid" borderLeftColor="blue.400">
            <Text fontSize="sm" color="blue.700">
              <strong>Attempt {retryCount}:</strong> We're trying to reconnect to backend services...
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

        {failureReasons.length > 0 && (
          <Box bg="gray.50" p={4} borderRadius="md">
            <Text fontSize="sm" color="gray.600" mb={2} fontWeight="medium">
              Recent API Errors:
            </Text>
            <VStack gap={1} align="stretch">
              {failureReasons.slice(-3).map((reason, index) => (
                <Text key={index} fontSize="xs" color="gray.500" fontFamily="mono">
                  • {reason}
                </Text>
              ))}
            </VStack>
          </Box>
        )}

        <Box bg="blue.50" p={4} borderRadius="md" textAlign="center">
          <Text fontSize="sm" color="blue.600" mb={2}>
            <strong>What's happening?</strong>
          </Text>
          <Text fontSize="xs" color="blue.500" lineHeight="1.5">
            • Backend API services are temporarily unavailable
            <br />
            • Database connections may be experiencing issues
            <br />
            • Server maintenance or updates in progress
            <br />• Network connectivity problems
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
            bg="red.500 !important"
            onClick={handleRetry}
            flex={1}
            size={isMobile ? 'sm' : 'md'}
            isLoading={isRetrying}
            loadingText="Checking..."
          >
            {!isRetrying ? <Icon as={RefreshCw} w={4} h={4} /> : undefined}
            {isRetrying ? 'Checking...' : 'Retry API'}
          </ButtonComponent>
        </ButtonGroup>
      </MainFooter>
    </DialogComponent>
  );
}
