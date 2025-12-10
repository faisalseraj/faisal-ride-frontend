'use client';

import {
  Box,
  Link as ChakraLink,
  Container,
  Flex,
  Grid,
  GridItem,
  HStack,
  Heading,
  Icon,
  Text,
  VStack
} from '@chakra-ui/react';
import { Car, Mail, MapPin, Phone } from 'lucide-react';

import { motion } from 'framer-motion';
import { useColorModeValue } from '@/components/ui/color-mode';

const MotionBox = motion(Box);

const fadeInUp = {
  initial: { opacity: 0, y: 60 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, ease: "easeOut" }
};

export const LandingFooter = () => {
  const textColor = useColorModeValue('gray.900', 'gray.100');
  const subTextColor = useColorModeValue('gray.600', 'gray.300');
  const accentColor = useColorModeValue('blue.600', 'blue.300');
  const bgColor = useColorModeValue('white', 'gray.900');

  return (
    <MotionBox
      bg={bgColor}
      color={textColor}
      py={{ base: "30px", md: "60px" }}
      initial="initial"
      whileInView="animate"
      viewport={{ once: true }}
      variants={fadeInUp}
    >
      <Container maxW="7xl" px={{ base: 4, md: 6, lg: 8 }}>
        <Grid
          templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }}
          gap={{ base: 6, md: 12 }}
        >
          <GridItem colSpan={{ base: 1, sm: 2, lg: 1 }}>
            <VStack align={{ base: "center", sm: "start" }} gap={4}>
              <HStack gap={3}>
                <Icon as={Car} boxSize={{ base: 6, md: 8 }} color={accentColor} />
                <Heading size={{ base: "md", md: "lg" }} color={textColor}>Hits Towing Manager</Heading>
              </HStack>
              <Text color={subTextColor} maxW={{ base: "100%", sm: "300px" }} fontSize={{ base: "sm", md: "md" }} textAlign={{ base: "center", sm: "left" }}>
                The smartest way to manage parking spaces, optimize utilization, 
                and enhance user experience.
              </Text>
            </VStack>
          </GridItem>
          
          <GridItem>
            <VStack align={{ base: "center", sm: "start" }} gap={4}>
              <Heading size={{ base: "sm", md: "md" }} color={textColor}>Product</Heading>
              <VStack align={{ base: "center", sm: "start" }} gap={2}>
                <ChakraLink color={subTextColor} _hover={{ color: textColor }} fontSize={{ base: "xs", md: "sm" }}>
                  Features
                </ChakraLink>
                <ChakraLink color={subTextColor} _hover={{ color: textColor }} fontSize={{ base: "xs", md: "sm" }}>
                  Pricing
                </ChakraLink>
                <ChakraLink color={subTextColor} _hover={{ color: textColor }} fontSize={{ base: "xs", md: "sm" }}>
                  API
                </ChakraLink>
                <ChakraLink color={subTextColor} _hover={{ color: textColor }} fontSize={{ base: "xs", md: "sm" }}>
                  Integrations
                </ChakraLink>
              </VStack>
            </VStack>
          </GridItem>
          
          <GridItem>
            <VStack align={{ base: "center", sm: "start" }} gap={4}>
              <Heading size={{ base: "sm", md: "md" }} color={textColor}>Support</Heading>
              <VStack align={{ base: "center", sm: "start" }} gap={2}>
                <ChakraLink color={subTextColor} _hover={{ color: textColor }} fontSize={{ base: "xs", md: "sm" }}>
                  Help Center
                </ChakraLink>
                <ChakraLink color={subTextColor} _hover={{ color: textColor }} fontSize={{ base: "xs", md: "sm" }}>
                  Documentation
                </ChakraLink>
                <ChakraLink color={subTextColor} _hover={{ color: textColor }} fontSize={{ base: "xs", md: "sm" }}>
                  Contact Us
                </ChakraLink>
                <ChakraLink color={subTextColor} _hover={{ color: textColor }} fontSize={{ base: "xs", md: "sm" }}>
                  Status
                </ChakraLink>
              </VStack>
            </VStack>
          </GridItem>
          
          <GridItem>
            <VStack align={{ base: "center", sm: "start" }} gap={4}>
              <Heading size={{ base: "sm", md: "md" }} color={textColor}>Contact</Heading>
              <VStack align={{ base: "center", sm: "start" }} gap={3}>
                <HStack gap={3}>
                  <Icon as={Mail} color={accentColor} boxSize={{ base: 3, md: 4 }} />
                  <Text color={subTextColor} fontSize={{ base: "xs", md: "sm" }}>
                    support@hitsparkingmanager.com
                  </Text>
                </HStack>
                <HStack gap={3}>
                  <Icon as={Phone} color={accentColor} boxSize={{ base: 3, md: 4 }} />
                  <Text color={subTextColor} fontSize={{ base: "xs", md: "sm" }}>
                    +1 (555) 123-4567
                  </Text>
                </HStack>
                <HStack gap={3}>
                  <Icon as={MapPin} color={accentColor} boxSize={{ base: 3, md: 4 }} />
                  <Text color={subTextColor} fontSize={{ base: "xs", md: "sm" }}>
                    San Francisco, CA
                  </Text>
                </HStack>
              </VStack>
            </VStack>
          </GridItem>
        </Grid>
        
        <Box my={{ base: 6, md: 8 }} border="1px solid" borderColor="gray.700" />
        
        <Flex
          justify="space-between"
          align="center"
          direction={{ base: 'column', md: 'row' }}
          gap={{ base: 3, md: 4 }}
        >
          <VStack align={{ base: "center", md: "start" }} gap={1}>
            <Text color={subTextColor} fontSize={{ base: "xs", md: "sm" }} textAlign={{ base: "center", md: "left" }}>
              © 2024 Hits Towing Manager. All rights reserved.
            </Text>
            <HStack gap={4} fontSize={{ base: "xs", md: "sm" }}>
              <Text color={subTextColor} opacity={0.8}>
                Version {process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0'}
              </Text>
              <Text color={subTextColor} opacity={0.6}>
                {/* Built {process.env.NEXT_PUBLIC_BUILD_DATE || new Date().toISOString().split('T')[0]} */}
              </Text>
            </HStack>
          </VStack>
          <HStack gap={{ base: 4, md: 6 }} wrap="wrap" justify={{ base: "center", md: "flex-end" }}>
            <ChakraLink color={subTextColor} _hover={{ color: "white" }} fontSize={{ base: "xs", md: "sm" }}>
              Privacy Policy
            </ChakraLink>
            <ChakraLink color={subTextColor} _hover={{ color: "white" }} fontSize={{ base: "xs", md: "sm" }}>
              Terms of Service
            </ChakraLink>
            <ChakraLink color={subTextColor} _hover={{ color: "white" }} fontSize={{ base: "xs", md: "sm" }}>
              Cookie Policy
            </ChakraLink>
          </HStack>
        </Flex>
      </Container>
    </MotionBox>
  );
};
