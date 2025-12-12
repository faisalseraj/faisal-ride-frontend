'use client';

import { Box, Spinner, VStack } from '@chakra-ui/react';

import dynamic from 'next/dynamic';
import { useColorModeValue } from '@/components/ui/color-mode';

// Dynamic imports for better performance
const PageSEO = dynamic(() => import('../_components/SEO/PageSEO').then(mod => ({ default: mod.PageSEO })), {
  loading: () => null,
  ssr: true
});

const NotificationManager = dynamic(() => import('@/app/_components/Shared/NotificationManager'), {
  loading: () => (
    <Box 
      minH="400px" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="lg" color="blue.500" />
        <Box color="gray.600">Loading notifications...</Box>
      </VStack>
    </Box>
  ),
  ssr: false
});

export default function NotificationsPage() {
  const bgColor = useColorModeValue('gray.50', 'gray.900');

  return (
    <>
      <PageSEO page="notifications" />
      <Box bg={bgColor} minH="100vh">
        <Box p={{ md: 8, base: 2 }} className="font-sans">
          <NotificationManager />
        </Box>
      </Box>
    </>
  );
}
