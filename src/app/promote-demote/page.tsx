'use client';

import { Box, Card, Heading, Spinner, Text, VStack } from '@chakra-ui/react';
import { Suspense, useEffect } from 'react';
import { useApproveRejectPromoteDemote, useApproveRejectPromoteDemoteQuery } from '../_hooks/usePromoteDemote';

import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';

// Dynamic imports for better performance
const PageSEO = dynamic(() => import('../_components/SEO/PageSEO').then(mod => ({ default: mod.PageSEO })), {
  loading: () => null,
  ssr: true
});

const ButtonComponent = dynamic(() => import('@/components/Buttons/Button'), {
  loading: () => (
    <Box h="40px" w="120px" bg="gray.200" borderRadius="md" />
  ),
  ssr: false
});

const InvalidAccess = dynamic(() => import('../_components/InvalidAccess'), {
  loading: () => (
    <Box 
      minH="200px" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="lg" color="blue.500" />
        <Text color="gray.600">Loading access check...</Text>
      </VStack>
    </Box>
  ),
  ssr: false
});

const LinearDottedLoadingIndicator = dynamic(() => import('../_components/LinearLoader'), {
  loading: () => (
    <Box 
      minH="200px" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="lg" color="blue.500" />
        <Text color="gray.600">Loading...</Text>
      </VStack>
    </Box>
  ),
  ssr: false
});

const SuspenseLoading = dynamic(() => import('@/app/_components/Shared/Loading').then(mod => ({ default: mod.SuspenseLoading })), {
  loading: () => (
    <Box 
      minH="200px" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="lg" color="blue.500" />
        <Text color="gray.600">Loading...</Text>
      </VStack>
    </Box>
  ),
  ssr: false
});

const UnauthorizedAccess = dynamic(() => import('../_components/unauthorizeAccess'), {
  loading: () => (
    <Box 
      minH="200px" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="lg" color="blue.500" />
        <Text color="gray.600">Checking authorization...</Text>
      </VStack>
    </Box>
  ),
  ssr: false
});

interface Props {
  searchParams?: Record<string, string | string[]>;
}

const PromoteDemoteUserAcceptRejectScreen = () => {
  return (
    <>
      <PageSEO page="promote-demote" />
    <Suspense fallback={<SuspenseLoading />}>
      <UnauthorizedAccess allowedUserTypes={['admin', 'apartment-complex-owner', 'apartment-complex-manager'] as any}>
        <PromoteDemoteUserAdmin />
      </UnauthorizedAccess>
    </Suspense>
    </>
  );
};

const PromoteDemoteUserAdmin = () => {
  const [tokenObj, status] = useSearchParams();
  const token = tokenObj?.[1];
  const statusStr = status?.[1];
  // const { approveRejectPromoteDemote, data, isLoading, isCalled, error } = useApproveRejectPromoteDemote();
  const tokenStr = token as string;

  // useEffect(() => {
  //   if (!isLoading && !isCalled && tokenStr && (statusStr === 'accept' || statusStr === 'reject')) {
  //     approveRejectPromoteDemote({ token: tokenStr, status: statusStr } as any);
  //   }
  // }, [tokenStr, statusStr, isLoading, isCalled]);

  const { data, isLoading, error } = useApproveRejectPromoteDemoteQuery();
  if (!tokenStr || (statusStr !== 'accept' && statusStr !== 'reject')) {
    return <InvalidAccess />;
  }

  if (data?.message || error?.message) {
    return (
      <Box
        position="absolute"
        top="50%"
        left="50%"
        transform="translate(-50%, -50%)"
        margin="auto"
        w={{ md: '30%', base: '100%' }}
        bg="white"
        p={4}
        borderRadius="md"
      >
        <Heading textTransform={'capitalize'} as="h4" size="md" mb={2}>
          {statusStr} request
        </Heading>
        <Text>{data?.message || error?.message}</Text>
        <Box mt={4}>
          <ButtonComponent colorScheme="blue" onClick={() => (window.location.href = '/dashboard')}>
            Go to Home
          </ButtonComponent>
        </Box>
      </Box>
    );
  }

  return <SuspenseLoading />;
};

export default PromoteDemoteUserAcceptRejectScreen;
