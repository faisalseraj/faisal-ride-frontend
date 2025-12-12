'use client';

import { Box, Spinner, VStack } from '@chakra-ui/react';
import { redirect, useParams, useRouter } from 'next/navigation';

import { USER_TYPE_ManagerAndEmployees } from '@/app/_types';
import dynamic from 'next/dynamic';
import { useEffect } from 'react';

// Dynamic imports for better performance
const CompaniesContainer = dynamic(() => import('@/app/_containers/companies'), {
  loading: () => (
    <Box 
      minH="100vh" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="xl" color="blue.500" />
        <Box color="gray.600">Loading companies...</Box>
      </VStack>
    </Box>
  ),
  ssr: false
});

export default function Companies() {
  const { type } = useParams();
  const router = useRouter();
  useEffect(() => {
    if (
      !USER_TYPE_ManagerAndEmployees.slice(2, 4).includes(type as unknown as string) &&
      type !== 'apartment-complexes' &&
      type !== 'renter'
    ) {
      window.history.replaceState({}, document.title, '/');
      router.replace('/');
    }
  }, []);

  return <CompaniesContainer />;
}
