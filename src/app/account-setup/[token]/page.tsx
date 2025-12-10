'use client';

import { AccountSetupTokenResponse, verifyAccountSetupToken } from '@/app/_services/users.service';
import { Box, Container, Spinner, Text, VStack } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

import { AccountSetupForm } from '@/app/_components/Shared/AccountSetupForm';
import { pick } from 'lodash';
import { setCookie } from 'cookies-next';
import { toaster } from '@/components/ui/toaster';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useQueryClient } from '@tanstack/react-query';

export default function AccountSetupPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const token = params?.token as string;

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userData, setUserData] = useState<AccountSetupTokenResponse['user'] | null>(null);

  // Theme colors
  const bgColor = useColorModeValue('gray.50', 'gray.900');
  const cardBg = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.700', 'gray.200');

  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        setError('Invalid setup link');
        setIsLoading(false);
        return;
      }

      try {
        const response = await verifyAccountSetupToken(token);
        if (response && response?.user?.isSetupComplete) {
          // Account setup is already complete, redirect to login
          toaster.create({
            title: 'Account Already Setup',
            description: 'Your account is already set up. Please log in.',
            type: 'info',
            duration: 5000,
          });
          router.push('/auth/signin');
          return;
        }
        // Store tokens in cookies (same format as useSignIn)
        if (response && response?.tokens) {
          // Store full tokens object as JSON string (matches useSignIn format)
          setCookie('token', JSON.stringify(response.tokens), {
            path: '/',
          });
          // Store user with only necessary fields (matches useSignIn format)
          setCookie(
            'user',
            JSON.stringify(
              pick(response.user, 'userType', 'isSuperAdmin', 'isTowOperator', 'isPaidParkingSpaceProvider', 'fullName')
            ),
            {
              path: '/',
            }
          );
          // Set user in query cache for immediate access
          queryClient.setQueryData(['self'], response.user);
        }

        setUserData(response?.user || null);
        setIsLoading(false);
      } catch (err: any) {
        console.error('Token verification failed:', err);
        setError(err?.message || 'Invalid or expired setup link');
        setIsLoading(false);
      }
    };

    verifyToken();
  }, [token, router, queryClient]);

  const handleSetupComplete = () => {
    // Invalidate queries and redirect to dashboard
    queryClient.invalidateQueries();
    toaster.create({
      title: 'Setup Complete',
      description: 'Your account has been set up successfully!',
      type: 'success',
      duration: 5000,
    });
    router.push('/dashboard');
  };

  if (isLoading) {
    return (
      <Box minH="100vh" bg={bgColor} display="flex" alignItems="center" justifyContent="center">
        <VStack gap={4}>
          <Spinner size="xl" color="blue.500" />
          <Text color={textColor}>Verifying your setup link...</Text>
        </VStack>
      </Box>
    );
  }

  if (error) {
    return (
      <Box minH="100vh" bg={bgColor} display="flex" alignItems="center" justifyContent="center">
        <Container maxW="md">
          <Box bg={cardBg} p={8} borderRadius="xl" boxShadow="lg" textAlign="center">
            <VStack gap={4}>
              <Text fontSize="6xl">😕</Text>
              <Text fontSize="xl" fontWeight="bold" color="red.500">
                Invalid Setup Link
              </Text>
              <Text color={textColor}>{error}</Text>
              <Text fontSize="sm" color="gray.500">
                The setup link may have expired or is invalid. Please request a new invitation link.
              </Text>
              <Box
                as="button"
                onClick={() => router.push('/auth/signin')}
                bg="blue.500"
                color="white"
                px={6}
                py={2}
                borderRadius="md"
                _hover={{ bg: 'blue.600' }}
                mt={4}
              >
                Go to Login
              </Box>
            </VStack>
          </Box>
        </Container>
      </Box>
    );
  }

  if (!userData) {
    return null;
  }

  return (
    <Box minH="100vh" bg={bgColor} py={10}>
      <Container maxW="lg">
        <Box bg={cardBg} p={8} borderRadius="xl" boxShadow="lg">
          <VStack gap={6} align="stretch">
            {/* Welcome message */}
            <VStack gap={2} textAlign="center">
              <Text fontSize="3xl">👋</Text>
              <Text fontSize="2xl" fontWeight="bold" color={textColor}>
                Welcome, {userData.firstName}!
              </Text>
              <Text color="gray.500" fontSize="sm">
                Just a few more steps to complete your account setup
              </Text>
            </VStack>

            {/* Account Setup Form */}
            <AccountSetupForm
              asDialog={false}
              email={userData.email}
              phoneNumber={userData.phoneNumber}
              isDefaultPassword={userData.isDefaultPassword}
              onComplete={handleSetupComplete}
              dialogTitle="Complete Your Account"
            />
          </VStack>
        </Box>
      </Container>
    </Box>
  );
}
