'use client';

import { Box, Text } from '@chakra-ui/react';

import { AdminsPage } from '../_components/Shared/AdminsPage';
import { Header } from '../_components/Header';
import { useColorModeValue } from '@/components/ui/color-mode';

export default function AdminContainer() {
  const bgColor = useColorModeValue('gray.50', 'gray.900');
  const text = useColorModeValue('gray.600', 'gray.400');
  return (
    <Box bg={bgColor} minH="100vh">
      <Box p={{ md: 8, base: 2 }} className="font-sans">
        <Text color={text} mb={4} pl={4}>
          Super Admins can edit and update other admins, and promote them to Super Admins or demote them to Simple Admins.
        </Text>
        <AdminsPage />
      </Box>
    </Box>
  );
}
