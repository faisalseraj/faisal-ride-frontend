'use client';

import { Box, Spinner, VStack } from '@chakra-ui/react';

import dynamic from 'next/dynamic';

// Dynamic imports for better performance
const PageSEO = dynamic(() => import('@/app/_components/SEO/PageSEO').then(mod => ({ default: mod.PageSEO })), {
  loading: () => null,
  ssr: true
});

const RenterApartmentsView = dynamic(() => import('@/app/_components/Shared/RenterApartmentsView').then(mod => ({ default: mod.RenterApartmentsView })), {
  loading: () => (
    <Box 
      minH="400px" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="lg" color="blue.500" />
        <Box color="gray.600">Loading apartments view...</Box>
      </VStack>
    </Box>
  ),
  ssr: false
});

export default function Checklicense() {
  return (
    <>
      <PageSEO page="renter" />
      
    <Box p={{ md: 8, base:2 }} className="font-sans">

      <RenterApartmentsView />
    </Box>
    </>
  );
}
