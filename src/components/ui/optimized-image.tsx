'use client';

import { Box, Center, Icon, Image } from '@chakra-ui/react';

import { AlertTriangle } from 'lucide-react';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useState } from 'react';

// import Image, { ImageProps } from 'next/image';


const shimmer = `
  0% { background-position: -1000px 0; }
  100% { background-position: 1000px 0; }
`;

interface OptimizedImageProps  {
  alt: string;
  src: string;
  priority?: boolean;
  quality?: number;
  width?: number;
  sizes?: string;
  minH?: string | { base?: string; sm?: string; md?: string; lg?: string; xl?: string };
  maxH?: string | { base?: string; sm?: string; md?: string; lg?: string; xl?: string };
  objectFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
  borderRadius?: string | { base?: string; sm?: string; md?: string; lg?: string; xl?: string };
}

export const OptimizedImage: React.FC<OptimizedImageProps> = ({
  alt,
  src,
  priority = false,
  quality = 75,
  sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw',
  minH = '200px',
  maxH,
  objectFit = 'cover',
  borderRadius = 'md',
  ...rest
}) => {
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(true);

  const placeholderBg = useColorModeValue('gray.200', 'gray.700');
  const errorBg = useColorModeValue('red.100', 'red.800');
  const errorColor = useColorModeValue('red.500', 'red.300');
  const iconColor = useColorModeValue('gray.400', 'gray.500');

  if (imageError) {
    return (
      <Center
        w="100%"
        minH={minH}
        maxH={maxH}
        bg={errorBg}
        borderRadius={borderRadius}
        flexDirection="column"
        color={errorColor}
        p={{ base: 3, md: 4 }}
        textAlign="center"
      >
        <Icon as={AlertTriangle} boxSize={{ base: 6, md: 8 }} mb={2} />
        <Box fontSize={{ base: "xs", md: "sm" }}>Failed to load image</Box>
      </Center>
    );
  }

  return (
    <Box
      position="relative"
      w="100%"
      h="auto"
      minH={minH}
      maxH={maxH}
      overflow="hidden"
      borderRadius={borderRadius}
      css={{
        '& > img': {
          transition: 'opacity 0.3s ease-in-out',
          opacity: imageLoaded ? 1 : 0,
        },
      }}
    >
      {!imageLoaded && (
        <Center
          position="absolute"
          top="0"
          left="0"
          w="100%"
          h="100%"
          bg={placeholderBg}
          animation={`${shimmer} 2s infinite linear`}
          backgroundSize="1000px 100%"
          backgroundRepeat="no-repeat"
          zIndex={1}
        >
          <Icon as={Image} boxSize={{ base: 6, md: 8 }} color={iconColor} />
        </Center>
      )}
      <Box position="relative" w="100%" h="100%" minH={minH} maxH={maxH}>
        <Image
          src={src}
          alt={alt}
          // fill
          style={{ objectFit }}
          loading={priority ? 'eager' : 'lazy'}
          // quality={quality}
          sizes={sizes}
          // onError={() => setImageError(true)}
          // onLoad={() => setImageLoaded(true)}
        />
      </Box>
    </Box>
  );
};
