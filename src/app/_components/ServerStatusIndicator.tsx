"use client";

import { AlertTriangle, Wifi, WifiOff } from 'lucide-react';
import { Box, HStack, Icon, Text, useBreakpointValue } from '@chakra-ui/react';

import { useServerStatus } from '@/app/_hooks/useServerStatus';

export function ServerStatusIndicator() {
  const { isOnline, isChecking } = useServerStatus();
  const isMobile = useBreakpointValue({ base: true, md: false });

  if (isOnline) return null; // Don't show anything when server is online

  return (
    <Box
      position="fixed"
      top={4}
      right={4}
      zIndex={1000}
      bg="orange.500"
      color="white"
      px={3}
      py={2}
      borderRadius="md"
      boxShadow="lg"
      minW={isMobile ? "120px" : "150px"}
    >
      <HStack gap={2} justify="center">
        {isChecking ? (
          <>
            <Icon as={AlertTriangle} w={4} h={4} />
            <Text fontSize="xs" fontWeight="medium">
              Checking...
            </Text>
          </>
        ) : (
          <>
            <Icon as={WifiOff} w={4} h={4} />
            <Text fontSize="xs" fontWeight="medium">
              Server Offline
            </Text>
          </>
        )}
      </HStack>
    </Box>
  );
}
