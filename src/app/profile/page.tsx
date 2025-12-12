'use client';

import { Box, Spinner, Text, VStack } from '@chakra-ui/react';

import dynamic from 'next/dynamic';
import { useColorModeValue } from '@/components/ui/color-mode';

// Dynamic imports for better performance
const PageSEO = dynamic(() => import('@/app/_components/SEO/PageSEO').then(mod => ({ default: mod.PageSEO })), {
  loading: () => null,
  ssr: true
});

const UpdateProfile = dynamic(() => import('@/app/_components/Shared/UpdateProfile').then(mod => ({ default: mod.UpdateProfile })), {
  loading: () => (
    <Box 
      minH="400px" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="lg" color="blue.500" />
        <Text color="gray.600">Loading profile...</Text>
      </VStack>
    </Box>
  ),
  ssr: false
});

export default function ProfilePage() {
  const textColor = useColorModeValue('gray.600', 'gray.400');
  const bgColor = useColorModeValue('gray.50', 'gray.900');

  return (
    <>
      <PageSEO page="profile" />
      <Box bg={bgColor} minH="100vh">
        <Box p={{ md: 8, base: 2 }} className="font-sans">
          <VStack align="stretch" gap={6}>
            <Text color={textColor} mb={4} pl={4} fontSize="md">
              On this page, you can view and edit your profile details. You can update your first & last name, email and profile picture (Coming Soon).
            </Text>
            <UpdateProfile />
          </VStack>
        </Box>
      </Box>
    </>
  );
}
