'use client';

import { Box, Spinner, VStack } from '@chakra-ui/react';

import dynamic from 'next/dynamic';

// Dynamic imports for better performance
const PageSEO = dynamic(() => import('../_components/SEO/PageSEO').then(mod => ({ default: mod.PageSEO })), {
  loading: () => null,
  ssr: true
});

const VSFManagementPage = dynamic(() => import('../_components/Shared/VSFManagementPage').then(mod => ({ default: mod.VSFManagementPage })), {
  loading: () => (
    <Box 
      minH="100vh" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="xl" color="blue.500" />
        <Box color="gray.600">Loading VSF management...</Box>
      </VStack>
    </Box>
  ),
  ssr: false
});

export default function VSFManagement() {
  return (
    <>
      <PageSEO page="vsf-management" />
      <VSFManagementPage />
    </>
  );
}
