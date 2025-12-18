'use client';

import {
  Alert,
  AlertDescription,
  AlertIndicator,
  AlertTitle,
  Badge,
  Box,
  Card,
  CardBody,
  CardHeader,
  Flex,
  HStack,
  Heading,
  Icon,
  Text,
  VStack,
} from '@chakra-ui/react';
import { AlertTriangle, Bell, CheckCircle, Mail } from 'lucide-react';

import { useColorModeValue } from '@/components/ui/color-mode';

const emailNotifications = [
  {
    id: 'subscription_created',
    title: 'Subscription Created',
    description: 'Welcome email when your subscription is activated',
    status: 'active',
    priority: 'medium'
  },
  {
    id: 'payment_success',
    title: 'Payment Successful',
    description: 'Confirmation when payments are processed successfully',
    status: 'active',
    priority: 'medium'
  },
  {
    id: 'payment_failed',
    title: 'Payment Failed',
    description: 'Urgent alerts when payment processing fails',
    status: 'active',
    priority: 'high'
  },
  {
    id: 'subscription_canceled',
    title: 'Subscription Canceled',
    description: 'Notification when your subscription is canceled',
    status: 'active',
    priority: 'high'
  },
  {
    id: 'subscription_updated',
    title: 'Subscription Updated',
    description: 'Alerts when subscription status changes',
    status: 'active',
    priority: 'medium'
  },
  {
    id: 'trial_ending',
    title: 'Trial Ending Soon',
    description: 'Reminders before your free trial expires',
    status: 'active',
    priority: 'medium'
  }
];

export const SubscriptionEmailAlerts = () => {
  // Theme-aware colors
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const textColor = useColorModeValue('gray.700', 'gray.300');
  const subTextColor = useColorModeValue('gray.500', 'gray.400');
  const headingColor = useColorModeValue('gray.900', 'gray.100');
  const successColor = useColorModeValue('green.500', 'green.400');
  const warningColor = useColorModeValue('orange.500', 'orange.400');
  const errorColor = useColorModeValue('red.500', 'red.400');

  // Get priority color and icon
  const getPriorityInfo = (priority: string) => {
    switch (priority) {
      case 'high':
        return { color: errorColor, icon: AlertTriangle, badge: 'red' };
      case 'medium':
        return { color: warningColor, icon: CheckCircle, badge: 'orange' };
      case 'low':
        return { color: successColor, icon: CheckCircle, badge: 'green' };
      default:
        return { color: textColor, icon: CheckCircle, badge: 'gray' };
    }
  };

  return (
    <Card.Root bg={cardBg} border="1px solid" borderColor={borderColor}>
      <CardHeader>
        <HStack gap={3}>
          <Icon as={Bell} boxSize={6} color={headingColor} />
          <VStack align="start" gap={0}>
            <Heading size="lg" color={headingColor}>
              Email Notifications
            </Heading>
            <Text color={subTextColor} fontSize="sm">
              Your subscription email alerts are automatically managed
            </Text>
          </VStack>
        </HStack>
      </CardHeader>

      <CardBody>
        <VStack gap={6} align="stretch">
          {/* Summary */}
          <Alert.Root status="success" borderRadius="md">
            <AlertIndicator />
            <Box>
              <AlertTitle fontSize="sm">Email Notifications Active</AlertTitle>
              <AlertDescription fontSize="sm">
                You'll automatically receive email alerts for important subscription events. 
                All {emailNotifications.length} notification types are currently enabled and managed by our system.
              </AlertDescription>
            </Box>
          </Alert.Root >

          {/* Notification List */}
          <VStack gap={3} align="stretch">
            {emailNotifications.map((notification) => {
              const priorityInfo = getPriorityInfo(notification.priority);
              return (
                <Box
                  key={notification.id}
                  p={4}
                  bg={cardBg}
                  border="1px solid"
                  borderColor={borderColor}
                  borderRadius="md"
                >
                  <Flex justify="space-between" align="center">
                    <HStack gap={3} flex="1">
                      <Icon 
                        as={priorityInfo.icon} 
                        boxSize={5} 
                        color={priorityInfo.color} 
                      />
                      <VStack align="start" gap={1} flex="1">
                        <HStack gap={2}>
                          <Text fontWeight="semibold" color={headingColor}>
                            {notification.title}
                          </Text>
                          <Badge 
                            colorPalette={priorityInfo.badge}
                            size="sm"
                          >
                            {notification.priority}
                          </Badge>
                          <Badge 
                            colorPalette="green"
                            size="sm"
                          >
                            {notification.status}
                          </Badge>
                        </HStack>
                        <Text fontSize="sm" color={subTextColor}>
                          {notification.description}
                        </Text>
                      </VStack>
                    </HStack>
                    <Icon as={Mail} boxSize={4} color={successColor} />
                  </Flex>
                </Box>
              );
            })}
          </VStack>

          {/* Info */}
          <Alert.Root status="info" borderRadius="md">
            <AlertIndicator />
            <Box>
              <AlertTitle fontSize="sm">Automatic Management</AlertTitle>
              <AlertDescription fontSize="sm">
                These email notifications are automatically sent based on your subscription activity. 
                You don't need to configure anything - they're designed to keep you informed about important changes.
              </AlertDescription>
            </Box>
          </Alert.Root>
        </VStack>
      </CardBody>
    </Card.Root>
  );
};
