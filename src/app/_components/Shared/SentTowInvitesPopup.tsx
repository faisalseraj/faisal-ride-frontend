'use client';

import { AlertTriangle, Archive, Clock, Mail, Phone, RefreshCw, Send, Trash2, User, X } from 'lucide-react';
import {
  Badge,
  Box,
  HStack,
  Icon,
  Separator,
  Spinner,
  Stack,
  Text,
  VStack,
} from '@chakra-ui/react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { ISentTowInvite, getSentTowInvites, resendTowInvite, revokeTowInvite } from '@/app/_services/tow-requests.service';
import { useCallback, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import ButtonComponent from '@/components/Buttons/Button';
import { toaster } from '@/components/ui/toaster';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useSelf } from '@/app/_hooks/useSelf';

type TabType = 'active' | 'expired';

interface SentTowInvitesPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SentTowInvitesPopup({
  isOpen,
  onClose,
}: SentTowInvitesPopupProps) {
  const { self } = useSelf();
  const queryClient = useQueryClient();
  const [revokingToken, setRevokingToken] = useState<string | null>(null);
  const [confirmingToken, setConfirmingToken] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('active');

  // Theme-aware colors
  const iconColor = useColorModeValue('gray.600', 'gray.400');
  const headingColor = useColorModeValue('gray.700', 'gray.300');
  const textColor = useColorModeValue('gray.800', 'gray.100');
  const subTextColor = useColorModeValue('gray.600', 'gray.400');
  const lightTextColor = useColorModeValue('gray.500', 'gray.500');
  const separatorColor = useColorModeValue('gray.200', 'gray.600');
  const cardBg = useColorModeValue('gray.50', 'gray.700');
  const cardBorder = useColorModeValue('gray.200', 'gray.600');
  const badgeBg = useColorModeValue('green.100', 'green.900');
  const badgeColor = useColorModeValue('green.700', 'green.200');
  const expiredBadgeBg = useColorModeValue('red.100', 'red.900');
  const expiredBadgeColor = useColorModeValue('red.700', 'red.200');
  const warnBadgeBg = useColorModeValue('orange.100', 'orange.900');
  const warnBadgeColor = useColorModeValue('orange.700', 'orange.200');
  const confirmBg = useColorModeValue('red.50', 'red.900');
  const confirmBorder = useColorModeValue('red.200', 'red.700');
  const tabActiveBg = useColorModeValue('blue.500', 'blue.400');
  const tabInactiveBg = useColorModeValue('gray.100', 'gray.700');
  const tabActiveColor = useColorModeValue('white', 'white');
  const tabInactiveColor = useColorModeValue('gray.600', 'gray.400');

  // Check if user can view sent invites (tow company manager/owner)
  const canViewInvites = self && (
    self.userType === 'tow-company-owner' ||
    self.userType === 'tow-company-manager' ||
    self.userType === 'tow-company-employee'
  );

  // Fetch sent invites
  const { data: sentInvites, isLoading, refetch } = useQuery({
    queryKey: ['sent-tow-invites'],
    queryFn: getSentTowInvites,
    enabled: isOpen && !!canViewInvites,
  });

  // Helper to check if an invite is expired
  const isExpired = useCallback((dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    return date.getTime() <= now.getTime();
  }, []);

  // Separate invites into active and expired
  const { activeInvites, expiredInvites } = useMemo(() => {
    if (!sentInvites) return { activeInvites: [], expiredInvites: [] };
    
    const active: ISentTowInvite[] = [];
    const expired: ISentTowInvite[] = [];
    
    sentInvites.forEach((invite) => {
      if (isExpired(invite.expiresAt)) {
        expired.push(invite);
      } else {
        active.push(invite);
      }
    });
    
    return { activeInvites: active, expiredInvites: expired };
  }, [sentInvites, isExpired]);

  // Get current tab's invites
  const currentInvites = activeTab === 'active' ? activeInvites : expiredInvites;

  // Revoke invite mutation
  const { mutateAsync: revokeInviteMutation, isPending: isRevoking } = useMutation({
    mutationFn: revokeTowInvite,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sent-tow-invites'] });
      setConfirmingToken(null);
      toaster.create({
        title: 'Invite Cancelled',
        description: 'The tow invite has been cancelled and the invitee has been notified via email',
        type: 'success',
        duration: 4000,
      });
    },
    onError: (error: any) => {
      setConfirmingToken(null);
      toaster.create({
        title: 'Error',
        description: error?.message || 'Failed to cancel the invite',
        type: 'error',
        duration: 5000,
      });
    },
  });

  // Resend invite mutation
  const [resendingToken, setResendingToken] = useState<string | null>(null);
  const { mutateAsync: resendInviteMutation, isPending: isResending } = useMutation({
    mutationFn: resendTowInvite,
    onSuccess: (data: any) => {
      setResendingToken(null);
      toaster.create({
        title: 'Invite Resent',
        description: data?.message || 'The invitation link has been resent successfully',
        type: 'success',
        duration: 4000,
      });
    },
    onError: (error: any) => {
      setResendingToken(null);
      toaster.create({
        title: 'Error',
        description: error?.message || 'Failed to resend the invite',
        type: 'error',
        duration: 5000,
      });
    },
  });

  const handleResendClick = useCallback(async (token: string) => {
    setResendingToken(token);
    try {
      await resendInviteMutation(token);
    } finally {
      setResendingToken(null);
    }
  }, [resendInviteMutation]);

  const handleRevokeClick = useCallback((token: string) => {
    setConfirmingToken(token);
  }, []);

  const handleCancelConfirm = useCallback(() => {
    setConfirmingToken(null);
  }, []);

  const handleConfirmRevoke = useCallback(async (token: string) => {
    setRevokingToken(token);
    try {
      await revokeInviteMutation(token);
    } finally {
      setRevokingToken(null);
    }
  }, [revokeInviteMutation]);

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const formatExpiresIn = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((date.getTime() - now.getTime()) / (1000 * 60));

    if (diffInMinutes <= 0) return 'Expired';
    if (diffInMinutes < 60) return `${diffInMinutes}m left`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h left`;
    return `${Math.floor(diffInMinutes / 1440)}d left`;
  };

  const isExpiringSoon = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((date.getTime() - now.getTime()) / (1000 * 60));
    return diffInMinutes <= 15 && diffInMinutes > 0;
  };

  return (
    <DialogComponent
      isOpen={isOpen}
      onOpenChange={onClose}
      title="Sent Tow Invites"
      size="lg"
    >
      {/* Tabs */}
      <HStack gap={2} mb={4}>
        <Box
          as="button"
          px={4}
          py={2}
          borderRadius="md"
          bg={activeTab === 'active' ? tabActiveBg : tabInactiveBg}
          color={activeTab === 'active' ? tabActiveColor : tabInactiveColor}
          fontWeight={activeTab === 'active' ? 'semibold' : 'normal'}
          fontSize="sm"
          onClick={() => setActiveTab('active')}
          transition="all 0.2s"
          _hover={{ opacity: 0.9 }}
        >
          <HStack gap={2}>
            <Send size={14} />
            <Text>Active</Text>
            {activeInvites.length > 0 && (
              <Badge
                colorPalette={activeTab === 'active' ? 'white' : 'blue'}
                variant={activeTab === 'active' ? 'outline' : 'solid'}
                size="sm"
              >
                {activeInvites.length}
              </Badge>
            )}
          </HStack>
        </Box>
        <Box
          as="button"
          px={4}
          py={2}
          borderRadius="md"
          bg={activeTab === 'expired' ? tabActiveBg : tabInactiveBg}
          color={activeTab === 'expired' ? tabActiveColor : tabInactiveColor}
          fontWeight={activeTab === 'expired' ? 'semibold' : 'normal'}
          fontSize="sm"
          onClick={() => setActiveTab('expired')}
          transition="all 0.2s"
          _hover={{ opacity: 0.9 }}
        >
          <HStack gap={2}>
            <Archive size={14} />
            <Text>Expired</Text>
            {expiredInvites.length > 0 && (
              <Badge
                colorPalette={activeTab === 'expired' ? 'white' : 'gray'}
                variant={activeTab === 'expired' ? 'outline' : 'solid'}
                size="sm"
              >
                {expiredInvites.length}
              </Badge>
            )}
          </HStack>
        </Box>
      </HStack>

      <VStack gap={4} align="stretch" maxH="50vh" overflowY="auto">
        {isLoading ? (
          <Box py={8} textAlign="center">
            <Spinner size="lg" color="blue.500" />
            <Text mt={4} color={subTextColor}>Loading invites...</Text>
          </Box>
        ) : currentInvites.length === 0 ? (
          <Box py={8} textAlign="center">
            <Icon as={activeTab === 'active' ? Send : Archive} boxSize={12} color={lightTextColor} mb={4} />
            <Text color={subTextColor} fontSize="md">
              {activeTab === 'active' ? 'No active invites' : 'No expired invites'}
            </Text>
            <Text color={lightTextColor} fontSize="sm" mt={1}>
              {activeTab === 'active' 
                ? 'Send an invite to get started' 
                : 'Expired invites will appear here'}
            </Text>
          </Box>
        ) : (
          currentInvites.map((invite, index) => (
            <Box
              key={invite.token}
              p={4}
              bg={confirmingToken === invite.token ? confirmBg : cardBg}
              borderRadius="md"
              border="1px solid"
              borderColor={confirmingToken === invite.token ? confirmBorder : cardBorder}
              transition="all 0.2s"
            >
              {confirmingToken === invite.token ? (
                // Confirmation View
                <VStack gap={4} align="stretch">
                  <HStack gap={3}>
                    <Icon as={AlertTriangle} boxSize={6} color="red.500" />
                    <VStack align="start" gap={1}>
                      <Text fontWeight="bold" color="red.600" fontSize="md">
                        Cancel Invitation?
                      </Text>
                      <Text color={subTextColor} fontSize="sm">
                        This will cancel the invitation sent to{' '}
                        <Text as="span" fontWeight="semibold">
                          {invite.inviteeName || invite.inviteeEmail || invite.inviteePhone}
                        </Text>
                        . They will be notified via email.
                      </Text>
                    </VStack>
                  </HStack>
                  <HStack gap={2} justify="flex-end">
                    <ButtonComponent
                      size="sm"
                      variant="secondary"
                      onClick={handleCancelConfirm}
                      disabled={isRevoking}
                    >
                      Keep Invite
                    </ButtonComponent>
                    <ButtonComponent
                      size="sm"
                      colorScheme="red"
                      onClick={() => handleConfirmRevoke(invite.token)}
                      isLoading={revokingToken === invite.token}
                      disabled={isRevoking}
                    >
                      <Trash2 size={14} style={{ marginRight: '4px' }} />
                      Yes, Cancel Invitation
                    </ButtonComponent>
                  </HStack>
                </VStack>
              ) : (
                // Normal View
                <Stack direction={{ base: 'column', sm: 'row' }} justify="space-between" align={{ base: 'stretch', sm: 'center' }} gap={3}>
                  <VStack align="start" gap={2} flex={1}>
                    {/* Invitee Info */}
                    <HStack gap={2}>
                      <Icon as={User} w={4} h={4} color={iconColor} />
                      <Text fontWeight="semibold" color={textColor} fontSize="sm">
                        {invite.inviteeName || 'Unknown User'}
                      </Text>
                    </HStack>

                    {/* Contact Info */}
                    <HStack gap={4} flexWrap="wrap">
                      {invite.inviteeEmail && (
                        <HStack gap={1}>
                          <Icon as={Mail} w={3} h={3} color={iconColor} />
                          <Text color={subTextColor} fontSize="xs">
                            {invite.inviteeEmail}
                          </Text>
                        </HStack>
                      )}
                      {invite.inviteePhone && (
                        <HStack gap={1}>
                          <Icon as={Phone} w={3} h={3} color={iconColor} />
                          <Text color={subTextColor} fontSize="xs">
                            {invite.inviteePhone}
                          </Text>
                        </HStack>
                      )}
                    </HStack>

                    {/* Time Info */}
                    <HStack gap={4}>
                      <HStack gap={1}>
                        <Icon as={Clock} w={3} h={3} color={iconColor} />
                        <Text color={lightTextColor} fontSize="xs">
                          Sent {formatTimeAgo(invite.createdAt)}
                        </Text>
                      </HStack>
                      <Box
                        px={2}
                        py={0.5}
                        bg={
                          isExpired(invite.expiresAt) 
                            ? expiredBadgeBg 
                            : isExpiringSoon(invite.expiresAt) 
                              ? warnBadgeBg 
                              : badgeBg
                        }
                        borderRadius="sm"
                      >
                        <Text
                          fontSize="xs"
                          fontWeight="bold"
                          color={
                            isExpired(invite.expiresAt) 
                              ? expiredBadgeColor 
                              : isExpiringSoon(invite.expiresAt) 
                                ? warnBadgeColor 
                                : badgeColor
                          }
                        >
                          {formatExpiresIn(invite.expiresAt)}
                        </Text>
                      </Box>
                    </HStack>

                    {/* Token */}
                    <Text color={lightTextColor} fontSize="xs" fontFamily="mono">
                      Token: {invite.token}
                    </Text>
                  </VStack>

                  {/* Action Buttons - Only show for active invites */}
                  {activeTab === 'active' && (
                    <HStack gap={2} flexWrap={{ base: 'wrap', sm: 'nowrap' }} w={{ base: '100%', sm: 'auto' }}>
                      <ButtonComponent
                        size="sm"
                        colorScheme="blue"
                        variant="outline"
                        onClick={() => handleResendClick(invite.token)}
                        isLoading={resendingToken === invite.token}
                        disabled={isResending || isRevoking || confirmingToken !== null}
                        minW={{ base: '48%', sm: 'auto' }}
                      >
                        <RefreshCw size={14} style={{ marginRight: '4px' }} />
                        Resend
                      </ButtonComponent>
                      <ButtonComponent
                        size="sm"
                        colorScheme="red"
                        variant="outline"
                        onClick={() => handleRevokeClick(invite.token)}
                        disabled={isRevoking || isResending || confirmingToken !== null}
                        minW={{ base: '48%', sm: 'auto' }}
                      >
                        <X size={14} style={{ marginRight: '4px' }} />
                        Cancel
                      </ButtonComponent>
                    </HStack>
                  )}
                </Stack>
              )}

              {index < currentInvites.length - 1 && (
                <Separator borderColor={separatorColor} mt={4} display="none" />
              )}
            </Box>
          ))
        )}
      </VStack>

      <MainFooter mt={6}>
        <HStack justify="space-between" w="full">
          <Text color={lightTextColor} fontSize="sm">
            {activeTab === 'active' 
              ? `${activeInvites.length} active invite${activeInvites.length !== 1 ? 's' : ''}`
              : `${expiredInvites.length} expired invite${expiredInvites.length !== 1 ? 's' : ''}`
            }
          </Text>
          <ButtonComponent onClick={onClose} variant="secondary">
            Close
          </ButtonComponent>
        </HStack>
      </MainFooter>
    </DialogComponent>
  );
}

