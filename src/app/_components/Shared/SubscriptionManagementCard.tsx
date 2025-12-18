'use client';

import {
  Alert,
  AlertDescription,
  AlertIndicator,
  AlertTitle,
  Badge,
  Box,
  Button,
  Card,
  CardBody,
  CardHeader,
  Flex,
  HStack,
  Icon,
  Text,
  VStack,
} from '@chakra-ui/react';
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  CreditCard,
  ExternalLink,
  RefreshCw,
  X
} from 'lucide-react';

import { formatPriceWithInterval } from '@/app/_utils/billing.utils';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useRouter } from 'next/navigation';
import { useSelf } from '@/app/_hooks/useSelf';
import { useSubscriptionManagement } from '@/app/_hooks/useSubscriptionManagement';
import { useSubscriptionStatus } from '@/app/_hooks/useSubscriptionStatus';

interface SubscriptionManagementCardProps {
  companyId: string;
  showFullDetails?: boolean;
}

export const SubscriptionManagementCard = ({ 
  companyId, 
  showFullDetails = false 
}: SubscriptionManagementCardProps) => {
  const { self } = useSelf();
  const { hasActiveSubscription, subscription, isLoading } = useSubscriptionStatus();
  // const { handleManageSubscription, isLoading: isSubscriptionLoading } = useSubscriptionManagement({
  //   companyId,
  // });
  const router = useRouter();

  // Theme-aware colors
  const cardBg = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.600', 'gray.300');
  const headingColor = useColorModeValue('gray.800', 'gray.100');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const accentColor = useColorModeValue('blue.500', 'blue.400');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'green';
      case 'past_due':
        return 'red';
      case 'cancelled':
        return 'gray';
      case 'expired':
        return 'orange';
      default:
        return 'gray';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return CheckCircle;
      case 'past_due':
        return AlertTriangle;
      case 'cancelled':
        return X;
      case 'expired':
        return Clock;
      default:
        return Clock;
    }
  };

  if (isLoading) {
    return (
      <Card.Root bg={cardBg} borderRadius="lg" boxShadow="md">
        <CardBody>
          <Flex justify="center" align="center" py={8}>
            <Text color={textColor}>Loading subscription details...</Text>
          </Flex>
        </CardBody>
      </Card.Root>
    );
  }

  if (!hasActiveSubscription) {
    return (
      <Card.Root bg={cardBg} borderRadius="lg" boxShadow="md">
        <CardHeader>
          <VStack align="start" gap={2}>
            <Text fontSize="xl" fontWeight="bold" color={headingColor}>
              No Active Subscription
            </Text>
            <Text color={textColor}>Subscribe to a plan to access premium features</Text>
          </VStack>
        </CardHeader>
        <CardBody>
          <Alert.Root status="info" borderRadius="md" mb={4}>
            <AlertIndicator />
            <Box>
              <AlertTitle>Subscription Required</AlertTitle>
              <AlertDescription>
                You need an active subscription to access tow management features.
              </AlertDescription>
            </Box>
          </Alert.Root>
          {/* <Button
            colorPalette="blue"
            onClick={() => router.push('/checkout/subscription/required')}
            loading={isSubscriptionLoading}
          >
            <Icon as={CreditCard} boxSize={4} mr={2} />
            Choose a Plan
          </Button> */}
        </CardBody>
      </Card.Root>
    );
  }

  return (
    <Card.Root bg={cardBg} borderRadius="lg" boxShadow="md">
      <CardHeader>
        <Flex justify="space-between" align="center">
          <VStack align="start" gap={2}>
            <Text fontSize="xl" fontWeight="bold" color={headingColor}>
              Subscription Details
            </Text>
            <Text color={textColor}>Manage your subscription and billing</Text>
          </VStack>
          <HStack gap={2} flexDir={{ base: 'column', md: 'row' }}>
            {/* <Button
              size="sm"
              variant="outline"
              colorPalette="blue"
              onClick={() => router.push('/subscription-management')}
            >
              <Icon as={RefreshCw} boxSize={4} mr={2} />
              Manage
            </Button> */}
            {/* <Button
              size="sm"
              variant="outline"
              colorPalette="blue"
              onClick={handleManageSubscription}
              loading={isSubscriptionLoading}
            >
              <Icon as={ExternalLink} boxSize={4} mr={2} />
              Stripe Portal
            </Button> */}
          </HStack>
        </Flex>
      </CardHeader>
      <CardBody>
        <VStack align="stretch" gap={4}>
          <Flex justify="space-between" align="center">
            <Text fontSize="sm" color={textColor}>
              Current Plan
            </Text>
            <Text fontSize="lg" fontWeight="bold" color={headingColor}>
              {subscription?.tierId?.name || 'N/A'}
            </Text>
          </Flex>
          
          <Flex justify="space-between" align="center">
            <Text fontSize="sm" color={textColor}>
              Status
            </Text>
            <HStack>
              <Icon 
                as={getStatusIcon(subscription?.status || '')} 
                boxSize={4} 
                color={`${getStatusColor(subscription?.status || '')}.500`}
              />
              <Badge 
                colorPalette={getStatusColor(subscription?.status || '')}
                variant="subtle"
              >
                {subscription?.status?.toUpperCase() || 'UNKNOWN'}
              </Badge>
            </HStack>
          </Flex>
          
          <Flex justify="space-between" align="center">
            <Text fontSize="sm" color={textColor}>
              Price
            </Text>
            <Text fontSize="lg" fontWeight="bold" color={headingColor}>
              {subscription?.tierId?.price && subscription?.tierId?.billingInterval 
                ? formatPriceWithInterval(subscription.tierId.price, subscription.tierId.billingInterval)
                : 'N/A'
              }
            </Text>
          </Flex>
          
          <Flex justify="space-between" align="center">
            <Text fontSize="sm" color={textColor}>
              Next Billing Date
            </Text>
            <Text fontSize="lg" fontWeight="bold" color={headingColor}>
              {subscription?.currentPeriodEnd ? 
                new Date(subscription.currentPeriodEnd).toLocaleDateString() : 
                'N/A'
              }
            </Text>
          </Flex>
          
          <Flex justify="space-between" align="center">
            <Text fontSize="sm" color={textColor}>
              Auto-Renewal
            </Text>
            <HStack>
              <Icon 
                as={subscription?.autoRenew ? CheckCircle : X} 
                boxSize={4} 
                color={subscription?.autoRenew ? 'green.500' : 'red.500'}
              />
              <Text color={headingColor}>
                {subscription?.autoRenew ? 'Enabled' : 'Disabled'}
              </Text>
            </HStack>
          </Flex>

          {subscription?.status === 'past_due' && (
            <Alert.Root status="error" borderRadius="md">
              <AlertIndicator />
              <Box>
                <AlertTitle>Payment Required</AlertTitle>
                <AlertDescription>
                  Your subscription payment failed. Please update your payment method to continue using the service.
                </AlertDescription>
              </Box>
            </Alert.Root>
          )}

          {showFullDetails && (
            <Box pt={4} borderTop="1px solid" borderColor={borderColor}>
              <Text fontSize="sm" color={textColor} mb={2}>
                Need to make changes? Use the management options above or visit the full subscription management page.
              </Text>
            </Box>
          )}
        </VStack>
      </CardBody>
    </Card.Root>
  );
};
