'use client'

import './style/style.css';

import { Box, Spinner, Text, VStack } from '@chakra-ui/react';

import { clearCookies } from '@/app/_utils/clearCookies';
import { getCookie } from 'cookies-next/client';
import { logout } from '@/app/_services/users.service';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSearchParamsUpdate } from '@/app/_hooks/useQueryParams';

const LogoutPage = () => {
  const { getParam } = useSearchParamsUpdate();
  const router = useRouter();
  const redirectTo = getParam('redirectTo') || '/';

  // Theme-aware colors
  const bgColor = useColorModeValue('gray.50', 'gray.900');
  const textColor = useColorModeValue('gray.900', 'gray.100');
  const subtextColor = useColorModeValue('gray.600', 'gray.400');
  const spinnerColor = useColorModeValue('primary.500', 'primary.400');

  const logoutInternal = async () => {
    try {
      const token = getCookie('token');
      const refreshToken = JSON.parse(token || JSON.stringify({}))?.refresh?.token;
      if (refreshToken) {
        await logout(refreshToken);
      }
    } catch (e) {
      console.error('Logout error:', e);
    } finally {
      clearCookies();
      
      // Use window.location.href to force full page reload and invalidate cache
      // If redirectTo is the landing page (/) or empty, redirect to signin without redirectTo
      // This will cause the signin to redirect to user's dashboard after login
      if (!redirectTo || redirectTo === '/' || redirectTo === '') {
        window.location.href = '/auth/signin';
      } else {
        const currentLink = encodeURIComponent(redirectTo);
        console.log(currentLink, 'encoded url in logout page');
        window.location.href = `/auth/signin?redirectTo=${currentLink}`;
      }
    }
  };

  useEffect(() => {
    logoutInternal();
  }, []);

  return (
    <Box
      className="logout-container"
      bg={bgColor}
      minH="100vh"
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      padding="20px"
      transition="background-color 0.2s ease"
    >
      <VStack gap={6} align="center">
        <Spinner
          size="xl"
          color={spinnerColor}
        />
        <VStack gap={2} textAlign="center">
          <Text
            fontSize="2xl"
            fontWeight="bold"
            color={textColor}
            className="heading"
          >
            Goodbye!
          </Text>
          <Text
            fontSize="lg"
            color={subtextColor}
            className="subheading"
          >
            You are now logged out.
          </Text>
        </VStack>
      </VStack>
    </Box>
  );
};

export default LogoutPage;
