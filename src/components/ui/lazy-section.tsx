'use client';

import { Box, BoxProps, Spinner, VStack } from '@chakra-ui/react';
import { useEffect, useRef, useState } from 'react';

import { motion } from 'framer-motion';

interface LazySectionProps extends BoxProps {
  children: React.ReactNode;
  threshold?: number;
  rootMargin?: string;
  fallback?: React.ReactNode;
  minHeight?: any;
}

const MotionBox = motion(Box);

export const LazySection = ({
  children,
  threshold = 0.1,
  rootMargin = '50px',
  fallback,
  minHeight = '200px',
  ...props
}: LazySectionProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          // Add a small delay to ensure smooth loading
          setTimeout(() => setIsLoaded(true), 100);
        }
      },
      {
        threshold,
        rootMargin,
      }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, [threshold, rootMargin]);

  const defaultFallback = (
    <VStack
      justify="center"
      align="center"
      minH={minHeight}
      gap={4}
    >
      <Spinner size="lg" color="blue.500" />
    </VStack>
  );

  return (
    <Box ref={ref} minH={minHeight} {...props}>
      {isVisible ? (
        <MotionBox
          initial={{ opacity: 0, y: 20 }}
          animate={isLoaded ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          {children}
        </MotionBox>
      ) : (
        fallback || defaultFallback
      )}
    </Box>
  );
};
