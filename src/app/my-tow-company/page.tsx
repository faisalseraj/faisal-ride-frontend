'use client';

import { Box, Heading, Spinner, Text, VStack } from '@chakra-ui/react';

import dynamic from 'next/dynamic';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useSelf } from '@/app/_hooks/useSelf';
import { useState } from 'react';

// Dynamic imports for better performance
const PageSEO = dynamic(() => import('../_components/SEO/PageSEO').then(mod => ({ default: mod.PageSEO })), {
  loading: () => null,
  ssr: true
});

const AddUpdateUser = dynamic(() => import('@/app/_components/Shared/AddUpdateUser').then(mod => ({ default: mod.AddUpdateUser })), {
  loading: () => (
    <Box 
      minH="400px" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="lg" color="blue.500" />
        <Box color="gray.600">Loading user form...</Box>
      </VStack>
    </Box>
  ),
  ssr: false
});

const ButtonComponent = dynamic(() => import('@/components/Buttons/Button'), {
  loading: () => (
    <Box h="40px" w="200px" bg="gray.200" borderRadius="md" />
  ),
  ssr: false
});

const TowCompaniesTable = dynamic(() => import('@/app/_components/Shared/TowCompaniesTableNew').then(mod => ({ default: mod.TowCompaniesTable })), {
  loading: () => (
    <Box 
      minH="400px" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="lg" color="blue.500" />
        <Box color="gray.600">Loading tow companies...</Box>
      </VStack>
    </Box>
  ),
  ssr: false
});

export default function Companies() {
  const { self } = useSelf();
  const [isOpen, setIsOpen] = useState(false);
  const afterSubmit = () => {
    // refetch();
    setIsOpen(false);
  };
  const bgColor = useColorModeValue('gray.50', 'gray.900');

  return (
    <>
      <PageSEO page="my-tow-company" />
      
    <Box bg={bgColor} minH="100vh">
      
      <Box p={{ md: 8, base:2 }} className=" font-sans">
      {isOpen ? (
        <AddUpdateUser
          userType="tow-company-owner"
          afterSubmit={afterSubmit}
          // setNewRecords={setNewRecords}
        />
      ) : null}
      {self?.userType === 'admin' && (
        <ButtonComponent
          float={'right'}
          my={4}
          onClick={() => setIsOpen(true)}
          className="gradient-btn"
          bg="gray.500 !important"
        >
          Add New Tow Company
        </ButtonComponent>
      )}

      <TowCompaniesTable />
      </Box>
    </Box>
    </>
  );
}
