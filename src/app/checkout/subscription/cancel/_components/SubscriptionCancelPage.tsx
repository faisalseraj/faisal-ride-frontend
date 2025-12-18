'use client';

import { ArrowLeft, CreditCard, Home, RefreshCw } from 'lucide-react';
import {
  Box,
  Button,
  Container,
  Flex,
  Heading,
  Icon,
  Text,
  VStack,
} from '@chakra-ui/react';

import ButtonComponent from '@/components/Buttons/Button';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useRouter } from 'next/navigation';

export const SubscriptionCancelPage = () => {
  const router = useRouter();

  // Theme-aware colors
  const bgColor = useColorModeValue('gray.50', 'gray.900');
  const cardBg = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.600', 'gray.300');
  const headingColor = useColorModeValue('gray.800', 'gray.100');
  const warningColor = useColorModeValue('orange.500', 'orange.400');
  const accentColor = useColorModeValue('blue.500', 'blue.400');

  const handleTryAgain = () => {
    router.push('/checkout/subscription/required');
  };

  const handleGoToDashboard = () => {
    router.push('/dashboard');
  };

  const handleGoBack = () => {
    router.back();
  };

  return (
    <Box minH="100vh" bg={bgColor} py={20}>
      <Container maxW="4xl" px={4}>
        <VStack gap={8} textAlign="center">
          {/* Warning Icon */}
          <Box
            p={6}
            bg={useColorModeValue('orange.50', 'orange.900')}
            borderRadius="full"
            border="2px solid"
            borderColor={useColorModeValue('orange.200', 'orange.700')}
          >
            <Icon as={CreditCard} boxSize={12} color={warningColor} />
          </Box>

          {/* Main Message */}
          <VStack gap={4}>
            <Heading size="xl" color={headingColor}>
              Subscription Cancelled
            </Heading>
            <Text color={textColor} fontSize="lg" maxW="600px">
              Your subscription process was cancelled. No charges have been made to your account.
            </Text>
          </VStack>

          {/* Info Card */}
          <Box
            bg={cardBg}
            borderRadius="xl"
            boxShadow="lg"
            border="1px solid"
            borderColor={useColorModeValue('gray.200', 'gray.600')}
            maxW="500px"
            w="full"
            p={8}
          >
            <VStack gap={6}>
              <VStack gap={2}>
                <Heading size="md" color={headingColor}>
                  What happened?
                </Heading>
                <Text color={textColor} fontSize="sm" textAlign="center">
                  You cancelled the subscription process before completing the payment. 
                  This could happen if you:
                </Text>
              </VStack>

              <VStack gap={3} align="start" w="full">
                <Flex align="center" gap={3}>
                  <Box w={2} h={2} bg={warningColor} borderRadius="full" />
                  <Text color={textColor} fontSize="sm">
                    Clicked the back button
                  </Text>
                </Flex>
                <Flex align="center" gap={3}>
                  <Box w={2} h={2} bg={warningColor} borderRadius="full" />
                  <Text color={textColor} fontSize="sm">
                    Closed the payment window
                  </Text>
                </Flex>
                <Flex align="center" gap={3}>
                  <Box w={2} h={2} bg={warningColor} borderRadius="full" />
                  <Text color={textColor} fontSize="sm">
                    Encountered a payment error
                  </Text>
                </Flex>
              </VStack>
            </VStack>
          </Box>

          {/* Action Buttons */}
          <VStack gap={4} w="full" maxW="400px">
            <ButtonComponent
              colorPalette="blue"
              size="lg"
              onClick={handleTryAgain}
              w="full"
              leftIcon={<Icon as={RefreshCw} boxSize={5} />}
              _hover={{
                transform: 'translateY(-2px)',
                boxShadow: 'xl',
              }}
              transition="all 0.2s"
            >
              Try Again
            </ButtonComponent>

            <Flex gap={3} w="full">
              <ButtonComponent
                variant="outline"
                onClick={handleGoBack}
                flex="1"
                leftIcon={<Icon as={ArrowLeft} boxSize={4} />}
              >
                Go Back
              </ButtonComponent>
              <ButtonComponent
                variant="outline"
                onClick={handleGoToDashboard}
                flex="1"
                leftIcon={<Icon as={Home} boxSize={4} />}
              >
                Dashboard
              </ButtonComponent>
            </Flex>
          </VStack>

          {/* Help Section */}
          <Box
            bg={cardBg}
            borderRadius="lg"
            boxShadow="md"
            maxW="600px"
            w="full"
            p={6}
          >
            <VStack gap={4} textAlign="center">
              <Heading size="md" color={headingColor}>
                Need Help?
              </Heading>
              <Text color={textColor} fontSize="sm">
                If you're experiencing issues with the subscription process, 
                please contact our support team for assistance.
              </Text>
              <ButtonComponent
                variant="outline"
                colorPalette="blue"
                onClick={() => router.push('/auth/contact-support')}
                size="sm"
              >
                Contact Support
              </ButtonComponent>
            </VStack>
          </Box>
        </VStack>
      </Container>
    </Box>
  );
};
