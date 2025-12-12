'use client';

import {
  Box,
  Container,
  Grid,
  Heading,
  Icon,
  Text,
  VStack
} from '@chakra-ui/react';
import {
  Car,
  Clock,
  MapPin,
  Shield,
  Smartphone,
  Users
} from 'lucide-react';

import { LazySection } from '@/components/ui/lazy-section';
import { motion } from 'framer-motion';
import { useColorModeValue } from '@/components/ui/color-mode';

const MotionBox = motion(Box);
const MotionVStack = motion(VStack);

const fadeInUp = {
  initial: { opacity: 0, y: 60 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, ease: "easeOut" }
};

const scaleIn = {
  initial: { opacity: 0, scale: 0.8 },
  animate: { opacity: 1, scale: 1 },
  transition: { duration: 0.6, ease: "easeOut" }
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

export const LandingFeatures = () => {
  const textColor = useColorModeValue('gray.800', 'gray.100');
  const subTextColor = useColorModeValue('gray.600', 'gray.300');
  const accentColor = useColorModeValue('secondary.500', 'secondary.400');
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const sectionBg = useColorModeValue('gray.50', 'gray.800');

  const features = [
    {
      icon: Users,
      title: 'Smart Matching',
      description: 'Connect with verified professionals traveling your route'
    },
    {
      icon: Shield,
      title: 'Safe & Secure',
      description: 'All users verified with background checks for your safety'
    },
    {
      icon: MapPin,
      title: 'Route Optimization',
      description: 'Find the best routes and save time on your commute'
    },
    {
      icon: Car,
      title: 'Cost Effective',
      description: 'Share ride costs and save money on inter-city travel'
    },
    {
      icon: Smartphone,
      title: 'Easy to Use',
      description: 'Simple mobile app for booking and managing rides'
    },
    {
      icon: Clock,
      title: 'Flexible Scheduling',
      description: 'Plan rides that fit your schedule, anytime, anywhere'
    }
  ];

  return (
    <LazySection
      id="features"
      py={{ base: "40px", md: "80px" }}
      bg={sectionBg}
      minHeight={{ base: "400px", md: "600px" }}
    >
      <Container maxW="7xl" px={{ base: 4, md: 6, lg: 8 }}>
        <MotionVStack
          gap={{ base: 8, md: 16 }}
          align="center"
          textAlign="center"
          initial="initial"
          animate="animate"
          variants={staggerContainer}
        >
          <MotionVStack
            gap={{ base: 3, md: 4 }}
            variants={fadeInUp}
          >
            <Heading size={{ base: "xl", sm: "2xl", md: "3xl" }} color={textColor}>
              Powerful Features
            </Heading>
            <Text fontSize={{ base: "md", sm: "lg", md: "xl" }} color={subTextColor} maxW={{ base: "100%", md: "600px" }} px={{ base: 2, md: 0 }}>
              Everything you need for safe, convenient, and cost-effective carpooling
            </Text>
          </MotionVStack>
          
          <Grid
            templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }}
            gap={{ base: 4, md: 8 }}
            w="100%"
          >
            {features.map((feature, index) => (
              <MotionBox
                key={index}
                variants={scaleIn}
                whileHover={{ y: -5 }}
                transition={{ duration: 0.3 }}
              >
                <Box
                  bg={cardBg}
                  p={{ base: 4, md: 8 }}
                  borderRadius={{ base: "lg", md: "xl" }}
                  textAlign="center"
                  border="1px solid"
                  borderColor={borderColor}
                  _hover={{
                    boxShadow: 'lg',
                    transform: 'translateY(-5px)'
                  }}
                  transition="all 0.3s ease"
                  h="100%"
                  minH={{ base: "200px", md: "auto" }}
                >
                  <Icon
                    as={feature.icon}
                    boxSize={{ base: 8, md: 12 }}
                    color={accentColor}
                    mb={{ base: 3, md: 4 }}
                  />
                  <Heading size={{ base: "sm", md: "lg" }} color={textColor} mb={{ base: 2, md: 3 }}>
                    {feature.title}
                  </Heading>
                  <Text color={subTextColor} fontSize={{ base: "xs", md: "md" }} lineHeight={{ base: "short", md: "base" }}>
                    {feature.description}
                  </Text>
                </Box>
              </MotionBox>
            ))}
          </Grid>
        </MotionVStack>
      </Container>
    </LazySection>
  );
};
