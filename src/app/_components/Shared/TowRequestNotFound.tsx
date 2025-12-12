'use client';

import { AlertTriangle, ArrowLeft, Home, RefreshCw, Search } from 'lucide-react';
import { Box, Button, HStack, Icon, Text, VStack, useBreakpointValue } from '@chakra-ui/react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';

import ButtonComponent from '@/components/Buttons/Button';
import { ButtonGroup } from '@chakra-ui/react';
import { useRouter } from 'next/navigation';

interface TowRequestNotFoundProps {
  towRequestId: string;
  isAccessDenied?: boolean;
  onRetry?: () => void;
  isRetrying?: boolean;
}

export function TowRequestNotFound({
  towRequestId,
  isAccessDenied = false,
  onRetry,
  isRetrying = false,
}: TowRequestNotFoundProps) {
  const router = useRouter();
  const isMobile = useBreakpointValue({ base: true, md: false });

  const handleGoHome = () => {
    router.push('/');
  };

  const handleGoToTowRequests = () => {
    router.push('/tow-requests');
  };

  const handleGoBack = () => {
    router.back();
  };

  return (
    <DialogComponent
      isOpen={true}
      onOpenChange={ handleGoToTowRequests} // Prevent closing
      title={isAccessDenied ? 'Access Denied' : 'Tow Request Not Found'}
      size={isMobile ? 'sm' : 'lg'}
    >
      <VStack gap={6} align="stretch">
        {/* Main Icon and Message */}
        <Box textAlign="center" py={4}>
          <Icon
            as={isAccessDenied ? AlertTriangle : Search}
            w={16}
            h={16}
            color={isAccessDenied ? 'red.500' : 'orange.500'}
            mb={4}
          />
          <Text fontSize="xl" fontWeight="bold" color="gray.700" mb={2}>
            {isAccessDenied ? 'Access Denied' : 'Tow Request Not Found'}
          </Text>
          <Text fontSize="md" color="gray.600" lineHeight="1.6">
            {isAccessDenied
              ? "You don't have permission to view this tow request. Please contact your administrator if you believe this is an error."
              : `The tow request with ID "${towRequestId}" could not be found. It may have been deleted, moved, or the ID might be incorrect.`}
          </Text>
        </Box>

        {/* Error Details */}
        <Box bg="gray.50" p={4} borderRadius="md">
          <Text fontSize="sm" color="gray.600" mb={2} fontWeight="semibold">
            What you can do:
          </Text>
          <VStack align="start" gap={2} fontSize="sm" color="gray.500">
            <Text>• Check if the tow request ID is correct</Text>
            <Text>• Verify you have the right permissions</Text>
            <Text>• Try refreshing the page</Text>
            <Text>• Go back to the tow requests list</Text>
            {!isAccessDenied && <Text>• Contact support if the issue persists</Text>}
          </VStack>
        </Box>

        {/* Tow Request ID Display */}
        <Box bg="blue.50" p={3} borderRadius="md" borderLeft="4px solid" borderLeftColor="blue.400">
          <Text fontSize="sm" color="blue.700">
            <strong>Request ID:</strong> {towRequestId}
          </Text>
        </Box>

        {/* Retry Section (only for not found, not access denied) */}
        {!isAccessDenied && onRetry && (
          <Box bg="green.50" p={3} borderRadius="md" borderLeft="4px solid" borderLeftColor="green.400" textAlign="center">
            <HStack justify="center" gap={2}>
              {isRetrying ? (
                <>
                  <Icon as={RefreshCw} w={4} h={4} color="green.500" className="animate-spin" />
                  <Text fontSize="sm" color="green.700">
                    Retrying...
                  </Text>
                </>
              ) : (
                <Text fontSize="sm" color="green.700">
                  Try refreshing to check if the tow request is now available
                </Text>
              )}
            </HStack>
          </Box>
        )}
      </VStack>

      <MainFooter>
        <ButtonGroup gap={3} w="full">
          

          {!isAccessDenied && onRetry && (
            <ButtonComponent
              className="gradient-btn"
              bg="blue.500 !important"
              onClick={onRetry}
              flex={1}
              size={isMobile ? 'sm' : 'md'}
              isLoading={isRetrying}
            >
              {!isRetrying ? <Icon as={RefreshCw} w={4} h={4} /> : undefined}
              {isRetrying ? 'Retrying...' : 'Try Again'}
            </ButtonComponent>
          )}

          <ButtonComponent
            className="gradient-btn"
            bg="green.500 !important"
            onClick={handleGoToTowRequests}
            flex={1}
            isLoading={isRetrying}
          >
            {<Icon as={Search} w={4} h={4} />}
            View All Requests
          </ButtonComponent>

          <ButtonComponent
            className="gradient-btn"
            bg="purple.500 !important"
            onClick={handleGoHome}
            flex={1}
            size={isMobile ? 'sm' : 'md'}

            disabled={isRetrying}
          >
            <Icon as={Home} w={4} h={4} />
            Go Home
          </ButtonComponent>
        </ButtonGroup>
      </MainFooter>
    </DialogComponent>
  );
}
