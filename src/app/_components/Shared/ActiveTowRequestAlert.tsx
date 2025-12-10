'use client';

import { Alert, AlertDescription, AlertIndicator, AlertTitle, Box, HStack, Icon, Stack, Text } from '@chakra-ui/react';
import { AnimatePresence, motion } from 'framer-motion';
import { Info, X } from 'lucide-react';

import ButtonComponent from '@/components/Buttons/Button';
import { getMostRecentActiveTowRequest } from '@/app/_services/tow-requests.service';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useSelf } from '@/app/_hooks/useSelf';
import { useState } from 'react';

export const ActiveTowRequestAlert = () => {
  const { self } = useSelf();
  const router = useRouter();
  const [isDismissed, setIsDismissed] = useState(false);

  // Theme-aware colors
  const bgColor = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.600', 'gray.300');
  const headingColor = useColorModeValue('gray.800', 'gray.100');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const hoverBgColor = useColorModeValue('gray.100', 'gray.700');

  // Check if user is a tow operator or parking space provider
  const shouldShowAlert =
    self &&
    (self.userType === 'tow-company-employee' || self.isTowOperator || self.userType?.includes('parking-spaces-provider'));

  // Fetch most recent active tow request
  const { data: activeTowRequestData, isLoading } = useQuery({
    queryKey: ['most-recent-active-tow-request'],
    queryFn: () => getMostRecentActiveTowRequest(),
    enabled: !!shouldShowAlert && !isDismissed,
    refetchInterval: 30000, // Refetch every 30 seconds
    staleTime: 10000, // Consider data stale after 10 seconds
  });

  const activeTowRequest = activeTowRequestData?.data;

  // Don't show if loading, user doesn't need alert, no active request, or is dismissed
  if (isLoading || !shouldShowAlert || !activeTowRequest || isDismissed) {
    return null;
  }

  const handleViewRequest = () => {
    const towRequestId = activeTowRequest.id || activeTowRequest._id;
    if (towRequestId) {
      router.push(`/tow-requests/${towRequestId}`);
    }
  };

  const handleDismiss = () => {
    setIsDismissed(true);
  };

  const getStatusText = () => {
    switch (activeTowRequest.status) {
      case 'ASSIGNED':
        return 'Assigned';
      case 'ACCEPTED':
        return 'Accepted';
      case 'IN_PROGRESS':
        return 'In Progress';
      default:
        return activeTowRequest.status;
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -50 }}
        transition={{ duration: 0.3 }}
      >
        <Alert.Root
          status="info"
          borderRadius="md"
          border="1px solid"
          borderColor={borderColor}
          bg={bgColor}
          mb={4}
        >
          <AlertIndicator display={{ base: 'none', md: 'flex' }}>
            <Icon as={Info} boxSize={5} color="blue.500" />
          </AlertIndicator>

          <Stack direction={{ base: 'column', md: 'row' }} gap={3} align={{ base: 'stretch', md: 'center' }} w="100%">
            <Box flex="1">
              <HStack gap={2} mb={1}>
                <Icon as={Info} boxSize={4} color="blue.500" display={{ base: 'block', md: 'none' }} />
                <AlertTitle fontSize={{ base: 'sm', md: 'md' }} fontWeight="bold" color={headingColor}>
                  Active Tow Request
                </AlertTitle>
              </HStack>
              <AlertDescription fontSize={{ base: 'xs', md: 'sm' }} color={textColor}>
                You have an active tow request ({getStatusText()}). Click below to view and manage it.
              </AlertDescription>
            </Box>

            <HStack gap={2} flexWrap="wrap" justify={{ base: 'space-between', md: 'flex-end' }} w={{ base: '100%', md: 'auto' }}>
              {/* Status Badge */}
              <Box px={2} py={1} bg="blue.100" borderRadius="sm" border="1px solid" borderColor="blue.200">
                <Text fontSize="xs" fontWeight="bold" color={textColor}>
                  {getStatusText().toUpperCase()}
                </Text>
              </Box>

              {/* Action Buttons */}
              <HStack gap={1}>
                <ButtonComponent
                  size="xs"
                  colorScheme="blue"
                  onClick={handleViewRequest}
                  _hover={{
                    transform: 'translateY(-1px)',
                    boxShadow: 'sm',
                  }}
                  transition="all 0.2s"
                >
                  View Request
                </ButtonComponent>

                <ButtonComponent
                  size="xs"
                  variant="secondary"
                  onClick={handleDismiss}
                >
                  <X size={12} />
                </ButtonComponent>
              </HStack>
            </HStack>
          </Stack>
        </Alert.Root>
      </motion.div>
    </AnimatePresence>
  );
};
