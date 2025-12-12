'use client';

import { AlertTriangle, ArrowLeft, Car, Home } from 'lucide-react';
import { Box, Center, Container, HStack, Heading, Icon, Spinner, Text, VStack } from '@chakra-ui/react';

import React from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { useColorModeValue } from '@/components/ui/color-mode';

// Dynamic imports for better performance
const PageSEO = dynamic(() => import('../_components/SEO/PageSEO').then((mod) => ({ default: mod.PageSEO })), {
  loading: () => null,
  ssr: true,
});

const ButtonComponent = dynamic(() => import('@/components/Buttons/Button'), {
  loading: () => <Box h="48px" w="200px" bg="gray.200" borderRadius="xl" />,
  ssr: false,
});

const Link = dynamic(() => import('next/link'), {
  loading: () => <Box h="48px" w="200px" bg="gray.200" borderRadius="xl" />,
  ssr: true,
});

const MotionBox = motion(Box);
const MotionVStack = motion(VStack);
const MotionHStack = motion(HStack);

// Animation styles - using CSS-in-JS approach
const floatStyle = {
  animation: 'float 2s ease-in-out infinite',
};

const NotFoundPage = () => {
  const bg = useColorModeValue('gray.50', 'gray.900');
  const text = useColorModeValue('gray.900', 'gray.100');
  const accent = useColorModeValue('blue.600', 'blue.400');
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const iconColor = useColorModeValue('red.500', 'red.400');
  const warningColor = useColorModeValue('orange.500', 'orange.400');
  const gifBg = useColorModeValue('gray.100', 'gray.700');

  return (
    <>
      <PageSEO page="404" />

      <Box minH="100vh" bg={bg} position="relative" overflow="hidden">
        {/* Background Pattern */}
        <Box
          position="absolute"
          top="0"
          left="0"
          right="0"
          bottom="0"
          opacity={0.05}
          backgroundImage="radial-gradient(circle, rgba(0,0,0,0.1) 1px, transparent 1px)"
          backgroundSize="20px 20px"
        />

        <Container maxW="6xl" py={20}>
          <Center minH="80vh">
            <MotionVStack
              gap={8}
              textAlign="center"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            >
              {/* Animated 404 with Car Icon */}
              <MotionBox
                position="relative"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{
                  duration: 0.8,
                  ease: 'easeOut',
                  delay: 0.2,
                }}
              >
                <VStack gap={4}>
                  {/* Large 404 Text */}
                  <HStack gap={2} align="center" justify="center">
                    <Text
                      fontSize={{ base: '6xl', md: '8xl', lg: '9xl' }}
                      fontWeight="black"
                      color={accent}
                      lineHeight="0.8"
                      textShadow="0 4px 8px rgba(0,0,0,0.1)"
                    >
                      4
                    </Text>

                    {/* Animated Car Icon */}
                    <MotionBox
                      animate={{
                        x: [0, 10, 0],
                        rotate: [0, 5, -5, 0],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    >
                      <Icon
                        as={Car}
                        boxSize={{ base: 16, md: 20, lg: 24 }}
                        color={iconColor}
                        filter="drop-shadow(0 4px 8px rgba(0,0,0,0.2))"
                      />
                    </MotionBox>

                    <Text
                      fontSize={{ base: '6xl', md: '8xl', lg: '9xl' }}
                      fontWeight="black"
                      color={accent}
                      lineHeight="0.8"
                      textShadow="0 4px 8px rgba(0,0,0,0.1)"
                    >
                      4
                    </Text>
                  </HStack>

                  {/* Warning Icon */}
                  <MotionBox
                    animate={{
                      scale: [1, 1.1, 1],
                      rotate: [0, 5, -5, 0],
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  >
                    <Icon
                      as={AlertTriangle}
                      boxSize={8}
                      color={warningColor}
                      filter="drop-shadow(0 2px 4px rgba(0,0,0,0.2))"
                    />
                  </MotionBox>
                </VStack>
              </MotionBox>

              {/* Main Content */}
              <MotionVStack
                gap={6}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
              >
                <Heading as="h1" fontSize={{ base: '2xl', sm: '3xl', md: '4xl' }} fontWeight="bold" color={text} maxW="2xl">
                  Oops! This Parking Space is Empty
                </Heading>

                <Text fontSize={{ base: 'lg', md: 'xl' }} color={text} opacity={0.8} maxW="2xl" lineHeight="tall">
                  The page you're looking for seems to have been towed away! Don't worry, our digital tow truck will help you
                  find your way back.
                </Text>

                {/* Animated Parking Meter */}
                <MotionBox
                  bg={cardBg}
                  p={8}
                  borderRadius="2xl"
                  border="2px solid"
                  borderColor={borderColor}
                  boxShadow="xl"
                  animate={{
                    y: [0, -5, 0],
                    boxShadow: [
                      '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                      '0 25px 30px -5px rgba(0, 0, 0, 0.15), 0 15px 15px -5px rgba(0, 0, 0, 0.08)',
                      '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                    ],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                >
                  <VStack gap={4}>
                    <Text fontSize="sm" color={text} opacity={0.7} textAlign="center">
                      💡 Quick Tip: This usually happens when a page has been moved or the URL is incorrect
                    </Text>

                    <Box
                      w="200px"
                      h="150px"
                      bg={gifBg}
                      borderRadius="lg"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      border="2px dashed"
                      borderColor={borderColor}
                      position="relative"
                      overflow="hidden"
                    >
                      <VStack gap={2}>
                        <MotionBox
                          animate={{
                            y: [0, -10, 0],
                            rotate: [0, 2, -2, 0],
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: 'easeInOut',
                          }}
                        >
                          <Icon as={Car} boxSize={8} color={accent} />
                        </MotionBox>
                      </VStack>

                      {/* Animated dots */}
                      <HStack position="absolute" bottom={2} gap={1}>
                        {[0, 1, 2].map((i) => (
                          <MotionBox
                            key={i}
                            w="4px"
                            h="4px"
                            bg={accent}
                            borderRadius="full"
                            animate={{
                              scale: [1, 1.5, 1],
                              opacity: [0.5, 1, 0.5],
                            }}
                            transition={{
                              duration: 1.5,
                              repeat: Infinity,
                              delay: i * 0.2,
                            }}
                          />
                        ))}
                      </HStack>
                    </Box>
                  </VStack>
                </MotionBox>

                {/* Action Buttons */}
                <MotionHStack
                  gap={4}
                  direction={{ base: 'column', sm: 'row' }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.6 }}
                >
                  <Link href="/" passHref>
                    <ButtonComponent
                      size="lg"
                      px={8}
                      py={6}
                      fontSize="lg"
                      fontWeight="semibold"
                      borderRadius="xl"
                      boxShadow="lg"
                      _hover={{
                        transform: 'translateY(-2px)',
                        boxShadow: 'xl',
                      }}
                      transition="all 0.3s ease"
                    >
                      <Home /> Go to Homepage
                    </ButtonComponent>
                  </Link>

                  <ButtonComponent
                    size="lg"
                    variant="secondary"
                    px={8}
                    py={6}
                    fontSize="lg"
                    fontWeight="semibold"
                    borderRadius="xl"
                    onClick={() => window.history.back()}
                    _hover={{
                      transform: 'translateY(-2px)',
                      boxShadow: 'lg',
                    }}
                    transition="all 0.3s ease"
                  >
                    <ArrowLeft /> Go Back
                  </ButtonComponent>
                </MotionHStack>
              </MotionVStack>
            </MotionVStack>
          </Center>
        </Container>
      </Box>
    </>
  );
};

export default NotFoundPage;
