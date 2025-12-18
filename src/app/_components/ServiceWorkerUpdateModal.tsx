'use client';

import { Box, HStack, Text, VStack } from '@chakra-ui/react';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';

interface ServiceWorkerUpdateModalProps {
  isOpen: boolean;
  onUpdate: () => void;
  onDismiss: () => void;
}

export function ServiceWorkerUpdateModal({ isOpen, onUpdate, onDismiss }: ServiceWorkerUpdateModalProps) {
  const [countdown, setCountdown] = useState(10);

  useEffect(() => {
    if (!isOpen) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          onUpdate();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, onUpdate]);

  if (!isOpen) return null;

  return (
    <Box
      position="fixed"
      top="0"
      left="0"
      right="0"
      bottom="0"
      bg="blackAlpha.600"
      zIndex="9999"
      display="flex"
      alignItems="center"
      justifyContent="center"
      p={4}
    >
      <Box
        bg="white"
        borderRadius="lg"
        p={6}
        maxW="md"
        w="full"
        boxShadow="xl"
        textAlign="center"
      >
        <VStack gap={4}>
          <Box
            w="16"
            h="16"
            bg="blue.100"
            borderRadius="full"
            display="flex"
            alignItems="center"
            justifyContent="center"
            fontSize="2xl"
          >
            🔄
          </Box>
          
          <VStack gap={2}>
            <Text fontSize="xl" fontWeight="bold" color="gray.800">
              New Version Available
            </Text>
            <Text color="gray.600" textAlign="center">
              A new version of the app is ready. Update now to get the latest features and improvements.
            </Text>
          </VStack>

          <Box
            bg="blue.50"
            p={3}
            borderRadius="md"
            w="full"
          >
            <Text fontSize="sm" color="blue.700">
              Auto-updating in {countdown} seconds...
            </Text>
          </Box>

          <HStack gap={3} w="full">
            <Button
              variant="outline"
              onClick={onDismiss}
              flex={1}
              colorPalette="gray"
            >
              Update Later
            </Button>
            <Button
              colorPalette="blue"
              onClick={onUpdate}
              flex={1}
            >
              Update Now
            </Button>
          </HStack>
        </VStack>
      </Box>
    </Box>
  );
}
