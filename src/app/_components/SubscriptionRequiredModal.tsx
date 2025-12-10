'use client';

import { AlertTriangle, CreditCard, Lock, LogOut, Pause, XCircle } from 'lucide-react';
import { Box, Flex, Icon, Text, VStack } from '@chakra-ui/react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';

import ButtonComponent from '@/components/Buttons/Button';
import Link from 'next/link';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useRouter } from 'next/navigation';
import { useSelf } from '@/app/_hooks/useSelf';
import { useSubscriptionStatus } from '@/app/_hooks/useSubscriptionStatus';

export const SubscriptionRequiredModal = () => {
  const { self } = useSelf();
  const {
    hasActiveSubscription,
    isLoading,
    subscriptionStatus,
    needsAttention,
    isPastDue,
    isExpired,
    isCanceled,
    isTrialing,
  } = useSubscriptionStatus();
  const router = useRouter();
  // Theme-aware colors using CSS custom properties
  const textColor = useColorModeValue('gray.700', 'gray.300');
  const getStatusInfo = () => {
    if (isExpired) {
      return {
        title: 'Subscription Expired',
        message: 'Your subscription has expired. Please renew your subscription to continue using tow management features.',
        actionText: 'Renew Subscription',
        icon: XCircle,
        color: 'red.500',
        bgColor: 'red.50',
        borderColor: 'red.200',
      };
    }
    if (isCanceled) {
      return {
        title: 'Subscription Canceled',
        message:
          'Your subscription has been canceled. Please reactivate your subscription to access tow management features.',
        actionText: 'Reactivate Subscription',
        icon: XCircle,
        color: 'red.500',
        bgColor: 'red.50',
        borderColor: 'red.200',
      };
    }
    if (subscriptionStatus === 'incomplete') {
      return {
        title: 'Incomplete Subscription',
        message:
          'Your subscription setup is incomplete. Please complete the subscription process to access tow management features.',
        actionText: 'Complete Setup',
        icon: AlertTriangle,
        color: 'yellow.500',
        bgColor: 'yellow.50',
        borderColor: 'yellow.200',
      };
    }
    if (subscriptionStatus === 'unpaid') {
      return {
        title: 'Unpaid Subscription',
        message:
          'Your subscription payment failed. Please update your payment method to continue using tow management features.',
        actionText: 'Update Payment',
        icon: AlertTriangle,
        color: 'red.500',
        bgColor: 'red.50',
        borderColor: 'red.200',
      };
    }
    if (subscriptionStatus === 'paused') {
      return {
        title: 'Subscription Paused',
        message:
          'Your subscription is currently paused. Please reactivate your subscription to access tow management features.',
        actionText: 'Reactivate Subscription',
        icon: Pause,
        color: 'blue.500',
        bgColor: 'blue.50',
        borderColor: 'blue.200',
      };
    }
    // Default case
    return {
      title: 'Subscription Required',
      message: 'You need an active subscription to access tow management features.',
      actionText: 'Choose Subscription Plan',
      icon: Lock,
      color: 'red.500',
      bgColor: 'red.50',
      borderColor: 'red.200',
    };
  };

  const statusInfo = getStatusInfo();

  const handleSubscribe = () => {
    router.push('/checkout/subscription/required');
  };

  // Check if user needs subscription
  const needsSubscription =
    self &&
    (self.userType === 'tow-company-owner' ||
      self.userType === 'tow-company-manager' ||
      self.userType === 'tow-company-employee');
  // Don't show modal if loading or user doesn't need subscription
  // Show modal for users with subscription issues (except past_due which gets limited access)
  if (isLoading || !needsSubscription || hasActiveSubscription) {
    return null;
  }

  return (
    <DialogComponent
      isOpen={true}
      onOpenChange={() => {}} // Prevent closing
      title={statusInfo.title}
      size="md"
    >
      <VStack gap={6} textAlign="center">
        {/* Status Icon */}
        <Box p={4} bg={statusInfo.bgColor} borderRadius="full" border="2px solid" borderColor={statusInfo.borderColor}>
          <Icon as={statusInfo.icon} boxSize={8} color={statusInfo.color} />
        </Box>

        {/* Description */}
        <Text color={textColor} fontSize="md">
          {statusInfo.message}
        </Text>

        {/* Current Status Display */}
        <Box p={3} bg="gray.50" borderRadius="md" border="1px solid" borderColor="gray.200">
          <Text fontSize="sm" color="gray.600" mb={1}>
            Current Status:
          </Text>
          <Text fontSize="lg" fontWeight="bold" color={statusInfo.color}>
            {subscriptionStatus?.toUpperCase() || 'No Subscription'}
          </Text>
        </Box>

        {/* Features List */}
        <VStack gap={3} align="start" w="full">
          <Text color={textColor} fontSize="sm" fontWeight="semibold">
            With a subscription, you can:
          </Text>
          <VStack gap={2} align="start" w="full">
            <Flex align="center" gap={2}>
              <Box w={2} h={2} bg="green.500" borderRadius="full" />
              <Text color={textColor} fontSize="sm">
                Create and manage tow requests
              </Text>
            </Flex>
            <Flex align="center" gap={2}>
              <Box w={2} h={2} bg="green.500" borderRadius="full" />
              <Text color={textColor} fontSize="sm">
                Access real-time GPS tracking
              </Text>
            </Flex>
            <Flex align="center" gap={2}>
              <Box w={2} h={2} bg="green.500" borderRadius="full" />
              <Text color={textColor} fontSize="sm">
                View analytics dashboard
              </Text>
            </Flex>
            <Flex align="center" gap={2}>
              <Box w={2} h={2} bg="green.500" borderRadius="full" />
              <Text color={textColor} fontSize="sm">
                Get priority support
              </Text>
            </Flex>
          </VStack>
        </VStack>

        {/* Warning Text */}
      </VStack>

      <MainFooter>
        <Flex gap={3} w="full" justify="space-between">
          <ButtonComponent
            variant="secondary"
            size="lg"
            p={4}
            as={Link}
            href="/auth/signout"
            prefetch
            _hover={{
              transform: 'translateY(-1px)',
              boxShadow: 'lg',
            }}
            transition="all 0.2s"
            flex="1"
          >
            <Icon as={LogOut} boxSize={5} mr={2} />
            Logout
          </ButtonComponent>

          <ButtonComponent
            size="lg"
            px={4}
            onClick={handleSubscribe}
            _hover={{
              transform: 'translateY(-1px)',
              boxShadow: 'lg',
            }}
            transition="all 0.2s"
            flex="3"
          >
            <Icon as={CreditCard} boxSize={5} mr={1} />
            {statusInfo.actionText}
          </ButtonComponent>
        </Flex>
      </MainFooter>
    </DialogComponent>
  );
};
