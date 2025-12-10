'use client';

import { Box, Skeleton, Spinner, VStack } from '@chakra-ui/react';

import dynamic from 'next/dynamic';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useSelf } from '../_hooks/useSelf';

// Dynamic imports for better performance
const PageSEO = dynamic(() => import('../_components/SEO/PageSEO').then(mod => ({ default: mod.PageSEO })), {
  loading: () => null,
  ssr: true
});

const TowRequestsTable = dynamic(() => import('../_components/Shared/TowRequestsTable').then(mod => ({ default: mod.TowRequestsTable })), {
  loading: () => (
    <Box 
      minH="400px" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="lg" color="blue.500" />
        <Box color="gray.600">Loading tow requests...</Box>
      </VStack>
    </Box>
  ),
  ssr: false
});

const TowRequestsList = () => {
  const { selfLoading } = useSelf();
  const bgColor = useColorModeValue('gray.50', 'gray.900');

  if (selfLoading) {
    return (
      <>
        <PageSEO page="tow-requests" />
        <Box bg={bgColor} minH="100vh">
          <VStack align="stretch">
            {[...Array(3).keys()].map((i) => (
              <Box key={i} padding={4} borderRadius="md" backgroundColor="gray.50">
                <Skeleton height="30px" />
                <Skeleton height="30px" />
                <Skeleton height="30px" />
              </Box>
            ))}
          </VStack>
        </Box>
      </>
    );
  }
  return (
    <>
      <PageSEO page="tow-requests" />
      <Box bg={bgColor} minH="100vh">
        <TowRequestsTable />
      </Box>
    </>
  );
};

export default TowRequestsList;
