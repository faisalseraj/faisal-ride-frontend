'use client';

import {
  Box,
  Container,
  Grid,
  HStack,
  Heading,
  Icon,
  Text,
  VStack
} from '@chakra-ui/react';

import { LazySection } from '@/components/ui/lazy-section';
import { Star } from 'lucide-react';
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

export const LandingTestimonials = () => {
  const textColor = useColorModeValue('gray.800', 'gray.100');
  const subTextColor = useColorModeValue('gray.600', 'gray.300');
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const sectionBg = useColorModeValue('white', 'gray.900');

  const testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'Software Engineer',
      content: 'Faisal Ride has made my daily commute so much better. I\'ve saved hundreds of dollars and met amazing professionals. The safety features give me complete peace of mind.',
      rating: 5
    },
    {
      name: 'Mike Chen',
      role: 'Marketing Director',
      content: 'I travel between cities weekly for work. Faisal Ride has cut my travel costs in half and I\'ve built great connections with fellow professionals along the way.',
      rating: 5
    },
    {
      name: 'Emily Rodriguez',
      role: 'Consultant',
      content: 'The matching system is brilliant - I always find someone going my route. The app is easy to use and the community is professional and friendly.',
      rating: 5
    }
  ];

  return (
    <LazySection
      id="testimonials"
      py={{ base: "60px", md: "80px" }}
      bg={sectionBg}
      minHeight="600px"
    >
      <Container maxW="7xl" px={{ base: 4, md: 6, lg: 8 }}>
        <MotionVStack
          gap={{ base: 12, md: 16 }}
          align="center"
          textAlign="center"
          initial="initial"
          animate="animate"
          variants={staggerContainer}
        >
          <MotionVStack
            gap={4}
            variants={fadeInUp}
          >
            <Heading size={{ base: "2xl", md: "3xl" }} color={textColor}>
              What Our Users Say
            </Heading>
            <Text fontSize={{ base: "lg", md: "xl" }} color={subTextColor} maxW="600px">
              Join thousands of satisfied customers who trust our platform
            </Text>
          </MotionVStack>
          
          <Grid
            templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }}
            gap={{ base: 6, md: 8 }}
            w="100%"
          >
            {testimonials.map((testimonial, index) => (
              <MotionBox
                key={index}
                variants={scaleIn}
                whileHover={{ y: -5 }}
                transition={{ duration: 0.3 }}
              >
                <Box
                  bg={cardBg}
                  p={{ base: 6, md: 8 }}
                  borderRadius="xl"
                  border="1px solid"
                  borderColor={borderColor}
                  _hover={{
                    boxShadow: 'lg',
                    transform: 'translateY(-5px)'
                  }}
                  transition="all 0.3s ease"
                  h="100%"
                >
                  <HStack gap={1} mb={4} justify="center">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Icon key={i} as={Star} color="yellow.400" />
                    ))}
                  </HStack>
                  
                  <Text color={subTextColor} mb={6} fontStyle="italic" fontSize={{ base: "sm", md: "md" }}>
                    "{testimonial.content}"
                  </Text>
                  
                  <VStack gap={1}>
                    <Text fontWeight="bold" color={textColor} fontSize={{ base: "sm", md: "md" }}>
                      {testimonial.name}
                    </Text>
                    <Text fontSize={{ base: "xs", md: "sm" }} color={subTextColor}>
                      {testimonial.role}
                    </Text>
                  </VStack>
                </Box>
              </MotionBox>
            ))}
          </Grid>
        </MotionVStack>
      </Container>
    </LazySection>
  );
};
