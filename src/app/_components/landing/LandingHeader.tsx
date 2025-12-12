'use client';

import { ArrowRight, Car, Gauge, LogOut } from 'lucide-react';
import { Box, Container, Flex, HStack, Heading, Icon, Link as ChakraLink, Text } from '@chakra-ui/react';
import { useEffect, useState } from 'react';

import ButtonComponent from '@/components/Buttons/Button';
import Link from 'next/link';
import ThemeToggle from '../ThemeToggle';
import { getCookie } from 'cookies-next/client';
import { motion } from 'framer-motion';
import { useColorModeValue } from '@/components/ui/color-mode';

const MotionBox = motion(Box);

export const LandingHeader = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<any>(null);

  const bgColor = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.800', 'gray.100');
  const accentColor = useColorModeValue('primary.500', 'primary.400');

  useEffect(() => {
    const token = getCookie('token');
    const userCookie = getCookie('user');

    if (token && userCookie) {
      setIsAuthenticated(true);
      try {
        setUser(JSON.parse(userCookie));
      } catch (error) {
        console.error('Error parsing user cookie:', error);
      }
    }
  }, []);

  return (
    <MotionBox
      as="nav"
      position="fixed"
      top="0"
      left="0"
      right="0"
      zIndex="1000"
      bg={bgColor}
      boxShadow="sm"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <Container maxW="7xl" py={{ base: 3, md: 4 }} px={{ base: 4, md: 6 }}>
        <Flex justify="space-between" align="center" wrap="wrap" gap={{ base: 2, md: 0 }}>
          <HStack gap={{ base: 2, md: 4 }} minW="fit-content">
            <Link href="/" passHref>
              <HStack gap={{ base: 2, md: 3 }} cursor="pointer" _hover={{ opacity: 0.8 }} transition="opacity 0.2s">
                <Icon as={Car} boxSize={{ base: 6, md: 8 }} color={accentColor} />
                <Heading size={{ base: 'md', md: 'lg' }} color={textColor} whiteSpace="nowrap">
                  Faisal Ride
                </Heading>
              </HStack>
            </Link>
          </HStack>

          {/* Navigation Links - Hidden on mobile, shown on desktop */}
          <HStack gap={{ base: 2, md: 6 }} display={{ base: 'none', md: 'flex' }}>
            <ChakraLink
              href="#features"
              color={textColor}
              fontSize="sm"
              fontWeight="medium"
              _hover={{ color: accentColor }}
              transition="color 0.2s"
            >
              Features
            </ChakraLink>
            <ChakraLink
              href="#pricing"
              color={textColor}
              fontSize="sm"
              fontWeight="medium"
              _hover={{ color: accentColor }}
              transition="color 0.2s"
            >
              Pricing
            </ChakraLink>
            <ChakraLink
              href="#testimonials"
              color={textColor}
              fontSize="sm"
              fontWeight="medium"
              _hover={{ color: accentColor }}
              transition="color 0.2s"
            >
              Testimonials
            </ChakraLink>
          </HStack>

          <HStack gap={{ base: 2, md: 4 }} wrap="wrap" justify={{ base: 'flex-end', md: 'flex-start' }}>
            {isAuthenticated ? (
              <>
                <Text
                  fontSize={{ base: 'xs', md: 'sm' }}
                  color={textColor}
                  opacity={0.8}
                  display={{ base: 'none', sm: 'block' }}
                >
                  Welcome, {user?.fullName || 'User'}!
                </Text>
                <ButtonComponent
                  as={Link}
                  href="/dashboard"
                  prefetch
                  variant="secondary"
                  size={{ base: 'sm', md: 'md' }}
                  fontSize={{ base: 'xs', md: 'sm' }}
                  px={{ base: 3, md: 4 }}
                >
                  <Gauge /> <Text display={{ base: 'none', sm: 'inline' }}>Dashboard</Text>
                </ButtonComponent>

                <ButtonComponent
                  variant="secondary"
                  color={textColor}
                  as={Link}
                  href="/auth/signout"
                  prefetch
                  size={{ base: 'sm', md: 'md' }}
                  fontSize={{ base: 'xs', md: 'sm' }}
                  px={{ base: 3, md: 4 }}
                >
                  <LogOut /> <Text display={{ base: 'none', sm: 'inline' }}>Logout</Text>
                </ButtonComponent>
              </>
            ) : (
              <>
                <ButtonComponent
                  as={Link}
                  href="/auth/signin"
                  prefetch
                  variant="secondary"
                  color={textColor}
                  size={{ base: 'sm', md: 'md' }}
                  fontSize={{ base: 'xs', md: 'sm' }}
                  px={{ base: 3, md: 4 }}
                >
                  Sign In
                </ButtonComponent>

                <Link href="/auth/signin" passHref>
                  <ButtonComponent size={{ base: 'sm', md: 'md' }} fontSize={{ base: 'xs', md: 'sm' }} px={{ base: 3, md: 4 }}>
                    Get Started <ArrowRight />
                  </ButtonComponent>
                </Link>
              </>
            )}
            <Box w={{ base: '16px', md: '20px' }}>
              <ThemeToggle size={{ base: 'sm', md: 'md' }} />
            </Box>
          </HStack>
        </Flex>
      </Container>
    </MotionBox>
  );
};
