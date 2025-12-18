'use client';

import {
  Alert,
  AlertDescription,
  AlertIndicator,
  AlertTitle,
  Box,
  Button,
  Flex,
  HStack,
  Icon,
  Stack,
  Text,
  VStack,
  useDisclosure,
} from '@chakra-ui/react';
import { AlertTriangle, CheckCircle, Clock, CreditCard, ExternalLink, RefreshCw, X, XCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

import ButtonComponent from '@/components/Buttons/Button';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useRouter } from 'next/navigation';
import { useSelf } from '@/app/_hooks/useSelf';
import { useState } from 'react';
import { useSubscriptionManagement } from '@/app/_hooks/useSubscriptionManagement';
import { useSubscriptionStatus } from '@/app/_hooks/useSubscriptionStatus';

export const SubscriptionHeaderAlert = () => {
  const { self } = useSelf();
  const router = useRouter();
  const [isDismissed, setIsDismissed] = useState(false);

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

  const companyId = self?.userType === 'tow-company-owner' ? self?.id! : self?.towCompanyId!;
  const { handleManageSubscription, isLoading: isSubscriptionLoading } = useSubscriptionManagement({
    companyId,
  });

  // Theme-aware colors
  const bgColor = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.600', 'gray.300');
  const headingColor = useColorModeValue('gray.800', 'gray.100');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const hoverBgColor = useColorModeValue('gray.100', 'gray.700');

  // Check if user needs subscription
  const needsSubscription =
    self &&
    (self.userType === 'tow-company-owner' ||
      self.userType === 'tow-company-manager' ||
      self.userType === 'tow-company-employee' ||
      self.userType?.includes('parking-spaces-provider'));

  // Check if user is the owner (only owners can subscribe)
  const isOwner = self?.userType === 'tow-company-owner';

  // Don't show if loading, user doesn't need subscription, has active subscription, or is dismissed
  if (isLoading || !needsSubscription || hasActiveSubscription || isDismissed) {
    return null;
  }

  const getAlertInfo = () => {
    if (isExpired) {
      return {
        status: 'error' as const,
        title: 'Subscription Expired',
        description: 'Your subscription has expired. Renew now to continue using tow management features.',
        actionText: 'Renew Now',
        icon: XCircle,
        color: 'red',
        bgColor: bgColor,
        borderColor: borderColor,
        titleColor: headingColor,
        descriptionColor: textColor,
      };
    }
    if (isCanceled) {
      return {
        status: 'error' as const,
        title: 'Subscription Canceled',
        description: 'Your subscription has been canceled. Reactivate now to access tow management features.',
        actionText: 'Reactivate',
        icon: XCircle,
        color: 'red',
        bgColor: bgColor,
        borderColor: borderColor,
        titleColor: headingColor,
        descriptionColor: textColor,
      };
    }
    if (subscriptionStatus === 'incomplete') {
      return {
        status: 'warning' as const,
        title: 'Incomplete Subscription',
        description: 'Your subscription setup is incomplete. Complete the process to access all features.',
        actionText: 'Complete Setup',
        icon: AlertTriangle,
        color: 'yellow',
        bgColor: bgColor,
        borderColor: borderColor,
        titleColor: headingColor,
        descriptionColor: textColor,
      };
    }
    if (subscriptionStatus === 'unpaid') {
      return {
        status: 'error' as const,
        title: 'Payment Failed',
        description: 'Your subscription payment failed. Update your payment method to continue.',
        actionText: 'Update Payment',
        icon: AlertTriangle,
        color: 'red',
        bgColor: bgColor,
        borderColor: borderColor,
        titleColor: headingColor,
        descriptionColor: textColor,
      };
    }
    if (subscriptionStatus === 'paused') {
      return {
        status: 'info' as const,
        title: 'Subscription Paused',
        description: 'Your subscription is currently paused. Reactivate to continue using tow management features.',
        actionText: 'Reactivate',
        icon: Clock,
        color: 'blue',
        bgColor: bgColor,
        borderColor: borderColor,
        titleColor: headingColor,
        descriptionColor: textColor,
      };
    }
    // Default case - no subscription
    return {
      status: 'warning' as const,
      title: 'Subscription Required',
      description: 'You need an active subscription to access tow management features.',
      actionText: 'Get Started',
      icon: CreditCard,
      color: 'orange',
      bgColor: bgColor,
      borderColor: borderColor,
      titleColor: headingColor,
      descriptionColor: textColor,
    };
  };

  const alertInfo = getAlertInfo();

  const handleSubscribe = () => {
    router.push('/checkout/subscription/required');
  };

  const handleManage = () => {
    handleManageSubscription();
  };

  const handleDismiss = () => {
    setIsDismissed(true);
  };

  // For non-owner users (PSP, managers, employees)
  if (!isOwner) {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -50 }}
          transition={{ duration: 0.3 }}
        >
          <Alert.Root
            status="warning"
            borderRadius="md"
            border="1px solid"
            borderColor={borderColor}
            bg={bgColor}
            mb={4}
          >
            <AlertIndicator display={{ base: 'none', md: 'flex' }}>
              <Icon as={AlertTriangle} boxSize={5} color="orange.500" />
            </AlertIndicator>

            <Stack direction={{ base: 'column', md: 'row' }} gap={3} align={{ base: 'stretch', md: 'center' }} w="100%">
              <Box flex="1">
                <HStack gap={2} mb={1}>
                  <Icon as={AlertTriangle} boxSize={4} color="orange.500" display={{ base: 'block', md: 'none' }} />
                  <AlertTitle fontSize={{ base: 'sm', md: 'md' }} fontWeight="bold" color={headingColor}>
                    Subscription Required
                  </AlertTitle>
                </HStack>
                <AlertDescription fontSize={{ base: 'xs', md: 'sm' }} color={textColor}>
                  Your company has not subscribed so you cannot access tow operations. Reach out to your company owner for
                  subscription.
                </AlertDescription>
              </Box>

              <HStack gap={2} flexWrap="wrap" justify={{ base: 'space-between', md: 'flex-end' }} w={{ base: '100%', md: 'auto' }}>
                {/* Status Badge */}
                <Box px={2} py={1} bg="orange.100" borderRadius="sm" border="1px solid" borderColor="orange.200">
                  <Text fontSize="xs" fontWeight="bold" color={textColor}>
                    NO SUBSCRIPTION
                  </Text>
                </Box>

                {/* Dismiss Button Only */}
                <ButtonComponent
                  size="xs"
                  variant="secondary"
                  colorPalette="gray"
                  onClick={handleDismiss}
                  _hover={{
                    bg: hoverBgColor,
                  }}
                  p={1}
                  minW="auto"
                >
                  <Icon as={X} boxSize={3} />
                </ButtonComponent>
              </HStack>
            </Stack>
          </Alert.Root>
        </motion.div>
      </AnimatePresence>
    );
  }

  // For owner users - show full alert with action buttons
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -50 }}
        transition={{ duration: 0.3 }}
      >
        <Alert.Root
          status={alertInfo.status}
          borderRadius="md"
          border="1px solid"
          borderColor={alertInfo.borderColor}
          bg={alertInfo.bgColor}
          mb={4}
        >
          <AlertIndicator display={{ base: 'none', md: 'flex' }}>
            <Icon as={alertInfo.icon} boxSize={5} color={`${alertInfo.color}.500`} />
          </AlertIndicator>

          <Stack direction={{ base: 'column', md: 'row' }} gap={3} align={{ base: 'stretch', md: 'center' }} w="100%">
            <Box flex="1">
              <HStack gap={2} mb={1}>
                <Icon as={alertInfo.icon} boxSize={4} color={`${alertInfo.color}.500`} display={{ base: 'block', md: 'none' }} />
                <AlertTitle fontSize={{ base: 'sm', md: 'md' }} fontWeight="bold" color={alertInfo.titleColor}>
                  {alertInfo.title}
                </AlertTitle>
              </HStack>
              <AlertDescription fontSize={{ base: 'xs', md: 'sm' }} color={alertInfo.descriptionColor}>
                {alertInfo.description}
              </AlertDescription>
            </Box>

            <Stack direction={{ base: 'column', sm: 'row' }} gap={2} w={{ base: '100%', md: 'auto' }}>
              {/* Status Badge */}
              <Box
                px={2}
                py={1}
                bg={`${alertInfo.color}.100`}
                borderRadius="sm"
                border="1px solid"
                borderColor={`${alertInfo.color}.200`}
                alignSelf={{ base: 'flex-start', md: 'center' }}
              >
                <Text fontSize="xs" fontWeight="bold" color={textColor}>
                  {subscriptionStatus?.toUpperCase() || 'NO SUBSCRIPTION'}
                </Text>
              </Box>

              {/* Action Buttons */}
              <HStack gap={1} justify={{ base: 'flex-end', md: 'flex-start' }} flexWrap="wrap">
                {subscriptionStatus && subscriptionStatus !== 'incomplete' && (
                  <ButtonComponent
                    size="xs"
                    variant="outline"
                    colorPalette={alertInfo.color}
                    onClick={handleManage}
                    loading={isSubscriptionLoading}
                    _hover={{
                      transform: 'translateY(-1px)',
                      boxShadow: 'sm',
                    }}
                    transition="all 0.2s"
                  >
                    <Icon as={ExternalLink} boxSize={3} mr={1} />
                    Manage
                  </ButtonComponent>
                )}

                <ButtonComponent
                  size="xs"
                  colorPalette={alertInfo.color}
                  onClick={handleSubscribe}
                  _hover={{
                    transform: 'translateY(-1px)',
                    boxShadow: 'sm',
                  }}
                  transition="all 0.2s"
                >
                  <Icon as={CreditCard} boxSize={3} mr={1} />
                  {alertInfo.actionText}
                </ButtonComponent>

                <ButtonComponent
                  size="xs"
                  variant="secondary"
                  colorPalette="gray"
                  onClick={handleDismiss}
                  _hover={{
                    bg: hoverBgColor,
                  }}
                  p={1}
                  minW="auto"
                >
                  <Icon as={X} boxSize={3} />
                </ButtonComponent>
              </HStack>
            </Stack>
          </Stack>
        </Alert.Root>
      </motion.div>
    </AnimatePresence>
  );
};
