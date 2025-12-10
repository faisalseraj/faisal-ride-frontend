'use client';

import { Box, Spinner, VStack } from '@chakra-ui/react';

import dynamic from 'next/dynamic';
import { useColorModeValue } from '@/components/ui/color-mode';

const PageSEO = dynamic(() => import('@/app/_components/SEO/PageSEO').then(mod => ({ default: mod.PageSEO })), {
  loading: () => null,
  ssr: true
});

const AdminSubscriptionsTable = dynamic(() => import('@/app/_components/Shared/AdminSubscriptionsTable').then(mod => ({ default: mod.AdminSubscriptionsTable })), {
  loading: () => (
    <Box
      minH="400px"
      display="flex"
      alignItems="center"
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="lg" color="blue.500" />
        <Box color="gray.600">Loading subscriptions table...</Box>
      </VStack>
    </Box>
  ),
  ssr: false
});

export default function AdminSubscriptionsPage() {
  const bgColor = useColorModeValue('gray.50', 'gray.900');

  return (
    <>
      <PageSEO page="admin-subscriptions" />
      <Box w='100%' bg={bgColor} minH="100vh" >
        <Box p={{ md: 8, base: 0 }} className=" font-sans">
          <AdminSubscriptionsTable />
        </Box>
      </Box>
    </>
  );
}
