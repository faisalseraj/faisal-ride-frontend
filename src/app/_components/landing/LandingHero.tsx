'use client';

import { ArrowRight, Clock, MapPin, Play, Shield, Users } from 'lucide-react';
import {
  Badge,
  Box,
  Circle,
  Container,
  Flex,
  Grid,
  GridItem,
  HStack,
  Heading,
  Icon,
  Spinner,
  Stack,
  Text,
  VStack,
} from '@chakra-ui/react';

import ButtonComponent from '@/components/Buttons/Button';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useColorModeValue } from '@/components/ui/color-mode';

// Dynamic import for ImageCarousel to reduce initial bundle size
const ImageCarousel = dynamic(() => import('./ImageCarousel'), {
  loading: () => (
    <Box 
      position="relative" 
      w="100%" 
      h={{ base: '300px', md: '400px', lg: '500px' }}
      display="flex"
      alignItems="center"
      justifyContent="center"
      bg="gray.100"
      borderRadius="xl"
    >
      <VStack gap={4}>
        <Spinner size="xl" color="blue.500" />
        <Text color="gray.600" fontSize="sm">Loading carousel...</Text>
      </VStack>
    </Box>
  )
});


export const LandingHero = () => {
  const textColor = useColorModeValue('gray.900', 'gray.100');
  const subTextColor = useColorModeValue('gray.700', 'gray.300');
  const accentColor = useColorModeValue('secondary.500', 'secondary.400');
  const accentHover = useColorModeValue('secondary.600', 'secondary.300');
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const bgColor = useColorModeValue('white', undefined);
  const bgGradient = useColorModeValue(undefined, 'linear-gradient(to bottom right, var(--chakra-colors-gray-900), var(--chakra-colors-gray-800))');
  const featureBg = useColorModeValue('gray.50', 'blue.900');
  const featureBorder = useColorModeValue('gray.200', 'blue.700');

  const stats = [
    { number: '10K+', label: 'Active Riders' },
    { number: '50K+', label: 'Rides Shared' },
    { number: '99.9%', label: 'Safety Rate' },
    { number: '24/7', label: 'Support' },
  ];

  const collaborationFeatures = [
    {
      icon: Users,
      title: 'Smart Matching',
      description: 'Connect with professionals traveling the same route',
    },
    {
      icon: Shield,
      title: 'Safe & Verified',
      description: 'All users verified for your peace of mind',
    },
    {
      icon: MapPin,
      title: 'Route Optimization',
      description: 'Find the best routes and save time on your commute',
    },
    {
      icon: Clock,
      title: 'Flexible Scheduling',
      description: 'Plan rides that fit your schedule',
    },
  ];

  return (
    <Box
      pt={{ base: '100px', md: '100px' }}
      pb={{ base: '60px', md: '100px' }}
      bg={bgColor}
      bgGradient={bgGradient}
      css={{
        animation: 'fadeIn 0.8s ease-out',
        '@keyframes fadeIn': {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
      }}
    >
      <Container maxW="8xl" px={{ base: 4, md: 6, lg: 8 }}>
        <Grid templateColumns={{ base: '1fr', lg: '1fr 1.5fr' }} gap={{ base: 6, md: 8, lg: 20 }} alignItems="center">
          <GridItem>
            <VStack 
              align={{ base: 'center', lg: 'start' }} 
              gap={{ base: 4, md: 6 }}
              css={{
                animation: 'slideInLeft 0.8s ease-out',
                '@keyframes slideInLeft': {
                  '0%': { opacity: 0, transform: 'translateX(-60px)' },
                  '100%': { opacity: 1, transform: 'translateX(0)' },
                },
              }}
            >
              <Badge bg={accentColor} color="white" px={3} py={1} borderRadius="full" fontSize={{ base: 'xs', md: 'sm' }}>
                🚀 Now Available
              </Badge>

              <Heading
                size={{ base: 'xl', sm: '2xl', md: '3xl', lg: '4xl' }}
                color={textColor}
                lineHeight="shorter"
                textAlign={{ base: 'center', lg: 'left' }}
              >
                Your Journey,
                <Text as="span" color={accentColor}>
                  {' '}
                  Shared Smartly
                </Text>
              </Heading>

              <Text
                fontSize={{ base: 'md', sm: 'lg', md: 'xl' }}
                color={subTextColor}
                maxW={{ base: '100%', lg: '500px' }}
                lineHeight="tall"
                textAlign={{ base: 'center', lg: 'left' }}
                px={{ base: 2, md: 0 }}
              >
                Faisal Ride connects professionals for safe, reliable inter-city carpooling. Save money, meet peers, and travel smarter.
              </Text>

              <Stack
                gap={{ base: 3, md: 4 }}
                direction={{ base: 'column', sm: 'row' }}
                w={{ base: '100%', sm: 'auto' }}
                justify={{ base: 'center', lg: 'flex-start' }}
              >
                <Link href="/auth/signin" passHref prefetch>
                  <ButtonComponent
                    size={{ base: 'sm', md: 'lg' }}
                    bg={accentColor}
                    color="white"
                    _hover={{ bg: accentHover }}
                    px={{ base: 4, md: 8 }}
                    py={{ base: 3, md: 6 }}
                    fontSize={{ base: 'sm', md: 'lg' }}
                    w={{ base: '100%', sm: 'auto' }}
                    minW={{ base: '200px', sm: 'auto' }}
                  >
                    Start Free Trial <ArrowRight />
                  </ButtonComponent>
                </Link>
                <ButtonComponent
                  size={{ base: 'sm', md: 'lg' }}
                  variant="outline"
                  px={{ base: 4, md: 8 }}
                  py={{ base: 3, md: 6 }}
                  fontSize={{ base: 'sm', md: 'lg' }}
                  w={{ base: '100%', sm: 'auto' }}
                  minW={{ base: '200px', sm: 'auto' }}
                >
                  <Play /> Watch Demo
                </ButtonComponent>
              </Stack>

              <HStack
                gap={{ base: 3, md: 8 }}
                wrap="wrap"
                justify={{ base: 'center', lg: 'flex-start' }}
                w="100%"
              >
                {stats.map((stat, index) => (
                  <VStack key={index} align="center" gap={1} minW={{ base: '60px', md: '80px' }} flex="1">
                    <Text fontSize={{ base: 'lg', md: '2xl' }} fontWeight="bold" color={accentColor}>
                      {stat.number}
                    </Text>
                    <Text fontSize={{ base: 'xs', md: 'sm' }} color={subTextColor} textAlign="center">
                      {stat.label}
                    </Text>
                  </VStack>
                ))}
              </HStack>
            </VStack>
          </GridItem>

          <GridItem>
            <VStack 
              position="relative" 
              order={{ base: -1, lg: 0 }} 
              gap={6}
              css={{
                animation: 'slideInRight 0.8s ease-out',
                '@keyframes slideInRight': {
                  '0%': { opacity: 0, transform: 'translateX(60px)' },
                  '100%': { opacity: 1, transform: 'translateX(0)' },
                },
              }}
            >
              {/* Main Carousel Section */}
              <Box
                position="relative"
                borderRadius={{ base: 'xl', md: '2xl' }}
                overflow="hidden"
                boxShadow={{ base: 'lg', md: '2xl' }}
                bg={cardBg}
                p={{ base: 1, md: 3, lg: 4 }}
                w="100%"
                mx="auto"
                border="1px solid"
                borderColor={borderColor}
                _hover={{
                  transform: 'translateY(-5px)',
                  boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                  transition: 'all 0.3s ease',
                }}
                transition="all 0.3s ease"
              >
                {/* Use the ImageCarousel component instead of static image */}
                <ImageCarousel />

                {/* Floating elements */}
                <Box
                  position="absolute"
                  top={{ base: '12px', md: '24px' }}
                  right={{ base: '12px', md: '24px' }}
                  bg="green.500"
                  color="white"
                  px={{ base: 2, md: 4 }}
                  py={{ base: 1, md: 2 }}
                  borderRadius="full"
                  fontSize={{ base: 'xs', md: 'sm' }}
                  fontWeight="bold"
                  boxShadow="lg"
                  css={{
                    animation: 'scaleIn 0.5s ease-out 1s both',
                    '@keyframes scaleIn': {
                      '0%': { transform: 'scale(0)', opacity: 0 },
                      '100%': { transform: 'scale(1)', opacity: 1 },
                    },
                  }}
                  _hover={{
                    bg: 'green.600',
                    transform: 'scale(1.05)',
                  }}
                >
                  🔴 Live
                </Box>
              </Box>

              {/* Features Grid Section */}
              <Box w="100%">
                <Heading size="lg" color={textColor} mb={4} textAlign={{ base: 'center', lg: 'left' }}>
                  Why Choose Faisal Ride
                </Heading>
                <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap={4} w="100%">
                  {collaborationFeatures.map((feature, index) => (
                    <Box 
                      key={index}
                      css={{
                        animation: `fadeInUp 0.6s ease-out ${0.1 * index}s both`,
                        '@keyframes fadeInUp': {
                          '0%': { opacity: 0, transform: 'translateY(20px)' },
                          '100%': { opacity: 1, transform: 'translateY(0)' },
                        },
                      }}
                    >
                      <Box
                        p={4}
                        bg={featureBg}
                        borderRadius="lg"
                        border="1px solid"
                        borderColor={featureBorder}
                        _hover={{
                          transform: 'translateY(-2px)',
                          boxShadow: 'md',
                          transition: 'all 0.2s ease',
                        }}
                        transition="all 0.2s ease"
                      >
                        <HStack gap={3} align="start">
                          <Circle
                            size="40px"
                            bg={accentColor}
                            color="white"
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                            flexShrink={0}
                          >
                            <Icon as={feature.icon} boxSize={5} />
                          </Circle>
                          <VStack align="start" gap={1} flex={1}>
                            <Text fontWeight="semibold" color={textColor} fontSize="sm">
                              {feature.title}
                            </Text>
                            <Text fontSize="xs" color={subTextColor} lineHeight="short">
                              {feature.description}
                            </Text>
                          </VStack>
                        </HStack>
                      </Box>
                    </Box>
                  ))}
                </Grid>
              </Box>
            </VStack>
          </GridItem>
        </Grid>
      </Container>
    </Box>
  );
};
