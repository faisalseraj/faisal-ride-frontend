'use client';

import { Box, Circle, HStack, Spinner, Text, VStack } from '@chakra-ui/react';
import { useEffect, useState } from 'react';

import { OptimizedImage } from '@/components/ui/optimized-image';
import { motion } from 'framer-motion';
import { useImageLoader } from '@/app/_hooks/useImageLoader';

const MotionBox = motion(Box);

// Carousel component
const ImageCarousel = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Define image names to load from API
  const imageNames = [
    '1.1.svg',
    '2.1.svg', 
    '3.1.svg',
    '4.1.svg',
    '5.1.svg',
    '6.1.svg',
    'tow-dashboard-dark.svg',
    'psp-dashboard-2.svg'
  ];

  // Define titles for each image
  const imageTitles = [
    'Real-time Dashboard',
    'Request Management', 
    'Live Tracking',
    'Analytics & Reports',
    'Chat System',
    'Notifications',
    'Tow Dashboard',
    'Parking Space Provider Dashboard'
  ];

  // Use the custom hook to load images
  const { images, isLoading } = useImageLoader(imageNames);

  // Update images with proper titles
  const imagesWithTitles = images.map((image, index) => ({
    ...image,
    title: imageTitles[index] || `Feature ${index + 1}`,
    alt: imageTitles[index] || `Dashboard Preview ${index + 1}`,
  }));

  useEffect(() => {
    if (imagesWithTitles.length === 0) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % imagesWithTitles.length);
    }, 10000);

    return () => clearInterval(interval);
  }, [imagesWithTitles.length]);

  // Show loading state
  if (isLoading) {
    return (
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
          <Text color="gray.600" fontSize="sm">Loading dashboard previews...</Text>
        </VStack>
      </Box>
    );
  }

  // Show error state if no images loaded
  if (imagesWithTitles.length === 0) {
    return (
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
        <Text color="gray.600">Unable to load dashboard previews</Text>
      </Box>
    );
  }

  return (
    <Box position="relative" w="100%" h={{ base: '300px', md: '400px', lg: '500px' }}>
      <MotionBox
        key={currentIndex}
        initial={{ opacity: 0, scale: 1.1 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.5 }}
        position="absolute"
        top="0"
        left="0"
        w="100%"
        h="100%"
      >
        {imagesWithTitles[currentIndex]?.loaded ? (
          <OptimizedImage
            src={imagesWithTitles[currentIndex].src}
            alt={imagesWithTitles[currentIndex].alt}
            width={800}
            minH={{md:'400px', base: '200px'}}
            objectFit="cover"
            borderRadius="xl"
          />
        ) : (
          <Box
            w="100%"
            h="100%"
            bg="gray.200"
            borderRadius="xl"
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            <Text color="gray.500">Image unavailable</Text>
          </Box>
        )}
        <Box
          position="absolute"
          bottom="0"
          left="0"
          right="0"
          bg="linear-gradient(transparent, rgba(0,0,0,0.7))"
          p={4}
          borderRadius="0 0 12px 12px"
          zIndex={2}
        >
          <Text color="white" fontSize="lg" fontWeight="bold">
            {imagesWithTitles[currentIndex]?.title || 'Dashboard Preview'}
          </Text>
        </Box>
      </MotionBox>

      {/* Dots indicator */}
      <HStack position="absolute" bottom="4" left="50%" transform="translateX(-50%)" gap={2} zIndex={3}>
        {imagesWithTitles.map((_, index) => (
          <Circle
            key={index}
            size="8px"
            bg={index === currentIndex ? 'white' : 'whiteAlpha.500'}
            cursor="pointer"
            onClick={() => setCurrentIndex(index)}
            transition="all 0.3s"
            _hover={{ bg: 'white' }}
          />
        ))}
      </HStack>
    </Box>
  );
};

export default ImageCarousel;
