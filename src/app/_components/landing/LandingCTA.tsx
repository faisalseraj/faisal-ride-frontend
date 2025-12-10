'use client';

import { ArrowRight, Gauge, Phone } from 'lucide-react';
import { Box, Container, HStack, Heading, Stack, Text, VStack } from '@chakra-ui/react';
import { useEffect, useState } from 'react';

import ButtonComponent from '@/components/Buttons/Button';
import Link from 'next/link';
import { getCookie } from 'cookies-next/client';
import { motion } from 'framer-motion';
import { useColorModeValue } from '@/components/ui/color-mode';

const MotionBox = motion(Box);

const fadeInUp = {
  initial: { opacity: 0, y: 60 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, ease: 'easeOut' },
};

export const LandingCTA = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const bgColor = useColorModeValue('white', 'gray.900');
  const textColor = useColorModeValue('gray.900', 'gray.100');
  const subTextColor = useColorModeValue('gray.600', 'gray.300');
  const accentColor = useColorModeValue('blue.600', 'blue.300');

  useEffect(() => {
    const token = getCookie('token');
    const userCookie = getCookie('user');

    if (token && userCookie) {
      setIsAuthenticated(true);
    }
  }, []);

  return (
    <MotionBox
      py={{ base: '40px', md: '80px' }}
      bg={bgColor}
      color={textColor}
      initial="initial"
      whileInView="animate"
      viewport={{ once: true }}
      variants={fadeInUp}
    >
      <Container maxW="7xl" px={{ base: 4, md: 6, lg: 8 }}>
        <VStack gap={{ base: 6, md: 8 }} textAlign="center">
          <Heading size={{ base: 'xl', sm: '2xl', md: '3xl' }} px={{ base: 2, md: 0 }}>
            {isAuthenticated ? 'Welcome Back to Your Dashboard!' : 'Ready to Transform Your Parking Management?'}
          </Heading>
          <Text
            fontSize={{ base: 'md', sm: 'lg', md: 'xl' }}
            maxW={{ base: '100%', md: '600px' }}
            color={subTextColor}
            px={{ base: 2, md: 0 }}
          >
            {isAuthenticated
              ? 'Access your parking management tools, view analytics, and manage your operations from your personalized dashboard.'
              : 'Join thousands of property managers, building owners, and residents who are already using our platform to streamline their parking operations.'}
          </Text>
          <Stack gap={{ base: 3, md: 4 }} direction={{ base: 'column', sm: 'row' }} w={{ base: '100%', sm: 'auto' }}>
            {isAuthenticated ? (
              <Link href="/dashboard" passHref>
                <ButtonComponent
                  size={{ base: 'sm', md: 'lg' }}
                  variant="secondary"
                  color="white"
                  px={{ base: 4, md: 8 }}
                  py={{ base: 3, md: 6 }}
                  fontSize={{ base: 'sm', md: 'lg' }}
                  w={{ base: '100%', sm: 'auto' }}
                  minW={{ base: '200px', sm: 'auto' }}
                >
                  <Gauge /> Go to Dashboard
                </ButtonComponent>
              </Link>
            ) : (
              <>
                <Link href="/auth/signin" passHref>
                  <ButtonComponent
                    size={{ base: 'sm', md: 'lg' }}
                    px={{ base: 4, md: 8 }}
                    py={{ base: 3, md: 6 }}
                    fontSize={{ base: 'sm', md: 'lg' }}
                    w={{ base: '100%', sm: 'auto' }}
                    minW={{ base: '200px', sm: 'auto' }}
                  >
                    Get Started Free <ArrowRight />
                  </ButtonComponent>
                </Link>
                <ButtonComponent
                  size={{ base: 'sm', md: 'lg' }}
                  variant="secondary"
                  px={{ base: 4, md: 8 }}
                  py={{ base: 3, md: 6 }}
                  fontSize={{ base: 'sm', md: 'lg' }}
                  w={{ base: '100%', sm: 'auto' }}
                  minW={{ base: '200px', sm: 'auto' }}
                >
                  <Phone /> Contact Sales
                </ButtonComponent>
              </>
            )}
          </Stack>
        </VStack>
      </Container>
    </MotionBox>
  );
};
