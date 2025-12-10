'use client';

import { Box, Flex, Text } from '@chakra-ui/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import { AdminAuthScreen } from '@/app/_components/Signin/CentralizedSignIn';
import LinearDottedLoadingIndicator from '@/app/_components/LinearLoader';
import { getCookie } from 'cookies-next/client';

const VerifyEmail = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const hasVerified = useRef(false);

  const verifyEmail = useCallback(
    async (tokenValue: string) => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL as string}/v1/auth/verify-email?token=${tokenValue}`,
          {
            method: 'POST',
            headers: {
              'x-api-key': process.env.NEXT_PUBLIC_API_KEY as string,
              'Content-Type': 'application/json',
            },
          }
        );

        const data = await response.json();
        if (response.ok) {
          const userCookie = getCookie('user');

          if (token && userCookie) {
            router.push('/');
          } else {
            router.push('/auth/signin');
          }
        } else {
          setError(
            data?.message || 'Could not verify your email. Please check your email again or reach out to admin support.'
          );
        }
      } catch (err) {
        setError('An error occurred while verifying your email. Please try again.');
      } finally {
        setIsLoading(false);
      }
    },
    [router]
  );

  useEffect(() => {
    if (token && !hasVerified.current) {
      hasVerified.current = true;
      verifyEmail(token);
    } else if (!token) {
      setIsLoading(false);
      setError('Token is missing');
    }
  }, [token, verifyEmail]);

  return (
    <Box minH="100vh" display="flex" flexDirection="column">
      <Box flex="1">
        <AdminAuthScreen title="Verifying your account" subTitle="Please wait while we verify your account" hideGoBack>
          <Flex bg="gray.400" p={4} borderRadius="md" justifyContent="center" flexDirection="column">
            {!token || error ? (
              <Box>
                <Text color="white" fontSize="xl" fontWeight="bold" textAlign="center">
                  {error || 'Token is missing, invalid or expired. Please recheck your email again or'}{' '}
                  <a style={{ textDecoration: 'underline', color: 'blue' }} href="/contact-support">
                    contact support
                  </a>
                </Text>
              </Box>
            ) : isLoading ? (
              <Box>
                <LinearDottedLoadingIndicator />
                <Text color="white" fontSize="xl" fontWeight="bold" textAlign="center">
                  Please wait while we verify your account
                </Text>
              </Box>
            ) : null}
          </Flex>
        </AdminAuthScreen>
      </Box>
    </Box>
  );
};

export default VerifyEmail;
