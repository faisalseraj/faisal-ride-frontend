'use client';

import { Alert, AlertDescription, AlertIndicator, AlertTitle, Box, HStack, Icon, Stack, Text } from '@chakra-ui/react';
import { AnimatePresence, motion } from 'framer-motion';
import { IPendingTowInvite, getPendingTowInvites, rejectTowInvite } from '@/app/_services/tow-requests.service';
import { Mail, X, XCircle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import ButtonComponent from '@/components/Buttons/Button';
import { toaster } from '@/components/ui/toaster';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useRouter } from 'next/navigation';
import { useSelf } from '@/app/_hooks/useSelf';
import { useSocket } from '@/app/_hooks/useSocket';

export const PendingTowInviteAlert = () => {
  const { self } = useSelf();
  const router = useRouter();
  const socket = useSocket();
  const queryClient = useQueryClient();
  const [dismissedTokens, setDismissedTokens] = useState<Set<string>>(new Set());
  const [rejectingToken, setRejectingToken] = useState<string | null>(null);

  // Theme-aware colors
  const bgColor = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.600', 'gray.300');
  const headingColor = useColorModeValue('gray.800', 'gray.100');
  const borderColor = useColorModeValue('green.200', 'green.600');
  const iconColor = useColorModeValue('green.500', 'green.400');
  const badgeBg = useColorModeValue('green.100', 'green.900');
  const badgeBorder = useColorModeValue('green.200', 'green.700');

  // Check if user is a tow requester (or any authenticated user who might receive invites)
  const shouldShowAlert = self && (
    self.userType === 'tow-requester' ||
    self.userType?.includes('parking-spaces-provider')
  );

  // Fetch pending invites
  const { data: pendingInvites, isLoading, refetch } = useQuery({
    queryKey: ['pending-tow-invites'],
    queryFn: () => getPendingTowInvites(),
    enabled: !!shouldShowAlert,
    refetchInterval: 60000, // Refetch every 60 seconds
    staleTime: 30000, // Consider data stale after 30 seconds
  });

  // Filter out dismissed invites
  const visibleInvites = pendingInvites?.filter(
    (invite) => !dismissedTokens.has(invite.token)
  ) || [];

  // Listen for real-time invite notifications via socket
  useEffect(() => {
    if (!socket || !self) return;

    const handleInviteEvent = (data: any) => {
      console.log('Received socket event for invites:', data);
      
      // Check for new invite events
      const isNewInviteEvent = 
        data.type === 'invitationReceived' || 
        data.type === 'pending' ||
        data.message?.includes('invitation') ||
        data.message?.includes('invited');
      
      // Check for cancelled invite events
      const isCancelledEvent = 
        data.type === 'invitationCancelled' ||
        data.message?.includes('cancelled');
      
      if (isNewInviteEvent || isCancelledEvent) {
        console.log('Invitation event detected, refetching pending invites...');
        refetch();
        
        // Show a toast if the invite was cancelled
        if (isCancelledEvent) {
          toaster.create({
            title: 'Invitation Cancelled',
            description: data.message || 'A tow request invitation has been cancelled',
            type: 'info',
            duration: 4000,
          });
        }
      }
    };

    // Listen on user-specific room and user ID room for invite events
    const userId = self?._id || self?.id;
    socket.on('tow-request-update', handleInviteEvent);
    socket.on('userNotification', handleInviteEvent);
    socket.on(`user-${userId}`, handleInviteEvent);

    return () => {
      socket.off('tow-request-update', handleInviteEvent);
      socket.off('userNotification', handleInviteEvent);
      socket.off(`user-${userId}`, handleInviteEvent);
    };
  }, [socket, self, refetch]);

  // Reject invite mutation
  const { mutateAsync: rejectInviteMutation, isPending: isRejecting } = useMutation({
    mutationFn: rejectTowInvite,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending-tow-invites'] });
      toaster.create({
        title: 'Invite Declined',
        description: 'You have declined the tow request invitation. The inviter has been notified.',
        type: 'info',
        duration: 4000,
      });
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error',
        description: error?.message || 'Failed to decline the invite',
        type: 'error',
        duration: 5000,
      });
    },
  });

  const handleAcceptInvite = useCallback((invite: IPendingTowInvite) => {
    // Navigate to the tow invite page with the token
    router.push(`/tow-invite/${invite.token}`);
  }, [router]);

  const handleRejectInvite = useCallback(async (invite: IPendingTowInvite) => {
    setRejectingToken(invite.token);
    try {
      await rejectInviteMutation(invite.token);
    } finally {
      setRejectingToken(null);
    }
  }, [rejectInviteMutation]);

  const handleDismiss = useCallback((token: string) => {
    setDismissedTokens((prev) => new Set([...prev, token]));
  }, []);

  // Don't show if loading, user doesn't need alert, or no invites
  if (isLoading || !shouldShowAlert || visibleInvites.length === 0) {
    return null;
  }

  // Show the most recent invite
  const latestInvite = visibleInvites[0];

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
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
          status="success"
          borderRadius="md"
          border="1px solid"
          borderColor={borderColor}
          bg={bgColor}
          mb={4}
        >
          <AlertIndicator display={{ base: 'none', md: 'flex' }}>
            <Icon as={Mail} boxSize={5} color={iconColor} />
          </AlertIndicator>

          <Stack direction={{ base: 'column', md: 'row' }} gap={3} align={{ base: 'stretch', md: 'center' }} w="100%">
            <Box flex="1">
              <HStack gap={2} mb={1}>
                <Icon as={Mail} boxSize={4} color={iconColor} display={{ base: 'block', md: 'none' }} />
                <AlertTitle fontSize={{ base: 'sm', md: 'md' }} fontWeight="bold" color={headingColor}>
                  New Tow Request Invitation
                  {visibleInvites.length > 1 && (
                    <Text as="span" fontSize="xs" fontWeight="normal" ml={2} opacity={0.7}>
                      (+{visibleInvites.length - 1} more)
                    </Text>
                  )}
                </AlertTitle>
              </HStack>
              <AlertDescription fontSize={{ base: 'xs', md: 'sm' }} color={textColor}>
                {latestInvite.inviterName || 'A tow company'} 
                {latestInvite.towCompanyName && ` from ${latestInvite.towCompanyName}`} 
                {' '}invited you to create a tow request.
                <Text as="span" fontSize="xs" opacity={0.7} ml={1}>
                  ({formatTimeAgo(latestInvite.createdAt)})
                </Text>
              </AlertDescription>
            </Box>

            <HStack gap={2} flexWrap="wrap" justify={{ base: 'space-between', md: 'flex-end' }} w={{ base: '100%', md: 'auto' }}>
              {/* Invite Badge */}
              <Box px={2} py={1} bg={badgeBg} borderRadius="sm" border="1px solid" borderColor={badgeBorder}>
                <Text fontSize="xs" fontWeight="bold" color={textColor}>
                  PENDING
                </Text>
              </Box>

              {/* Action Buttons */}
              <HStack gap={1}>
                <ButtonComponent
                  size="xs"
                  colorScheme="green"
                  onClick={() => handleAcceptInvite(latestInvite)}
                  disabled={isRejecting}
                  _hover={{
                    transform: 'translateY(-1px)',
                    boxShadow: 'sm',
                  }}
                  transition="all 0.2s"
                >
                  Accept
                </ButtonComponent>

                <ButtonComponent
                  size="xs"
                  colorScheme="red"
                  variant="outline"
                  onClick={() => handleRejectInvite(latestInvite)}
                  isLoading={rejectingToken === latestInvite.token}
                  disabled={isRejecting}
                  _hover={{
                    transform: 'translateY(-1px)',
                    boxShadow: 'sm',
                  }}
                  transition="all 0.2s"
                >
                  <XCircle size={12} style={{ marginRight: '2px' }} />
                  Decline
                </ButtonComponent>

                <ButtonComponent
                  size="xs"
                  variant="secondary"
                  onClick={() => handleDismiss(latestInvite.token)}
                  disabled={isRejecting}
                  title="Dismiss (hide temporarily)"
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

