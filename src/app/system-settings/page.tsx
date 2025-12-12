'use client';

import { Box, Spinner, VStack } from '@chakra-ui/react';

import dynamic from 'next/dynamic';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useState } from 'react';

// Dynamic imports for better performance
const PageSEO = dynamic(() => import('../_components/SEO/PageSEO').then(mod => ({ default: mod.PageSEO })), {
  loading: () => null,
  ssr: true
});

const SystemSettingsPreview = dynamic(() => import('../_components/Shared/SystemSettingsTable').then(mod => ({ default: mod.SystemSettingsPreview })), {
  loading: () => (
    <Box 
      minH="400px" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="lg" color="blue.500" />
        <Box color="gray.600">Loading system settings...</Box>
      </VStack>
    </Box>
  ),
  ssr: false
});

export default function SystemSettings() {
  const [isOpen, setIsOpen] = useState(false);
  const bgColor = useColorModeValue('gray.50', 'gray.900');
  
  const afterSubmit = () => {
    // refetch();
    setIsOpen(false);
  };
  return (
    <>
      <PageSEO page="system-settings" />
      <Box bg={bgColor} minH="100vh">
        <Box p={{ md: 8, base: 2 }} className=" font-sans">
          <SystemSettingsPreview />
        </Box>
      </Box>
    </>
  );
}
