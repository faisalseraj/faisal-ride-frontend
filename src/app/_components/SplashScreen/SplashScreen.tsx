'use client';

import { Box, HStack, Spinner, Text, VStack } from '@chakra-ui/react';
import React, { useEffect, useState } from 'react';

import { AnimatedCarLogo } from './AnimatedCarLogo';
import ThemeToggle from '../ThemeToggle';
import { keyframes } from '@emotion/react';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useSearchParams } from 'next/navigation';

// Keyframe animations
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const slideIn = keyframes`
  from { transform: translateX(-100%); }
  to { transform: translateX(0); }
`;

const glow = keyframes`
  0%, 100% { box-shadow: 0 0 20px rgba(49, 130, 206, 0.3); }
  50% { box-shadow: 0 0 30px rgba(49, 130, 206, 0.6), 0 0 40px rgba(49, 130, 206, 0.4); }
`;

const oscillate = keyframes`
  0%, 100% { transform: scale(1) rotate(0deg); }
  50% { transform: scale(1.05) rotate(180deg); }
`;

const pulse = keyframes`
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.7; transform: scale(1.05); }
`;

const bounce = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
`;

interface SplashScreenProps {
  isLoading: boolean;
  message?: string;
  onComplete?: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  isLoading,
  message = 'Loading your parking experience...',
  onComplete,
}) => {
  const [showContent, setShowContent] = useState(false);
  const [progress, setProgress] = useState(0);
  const searchParams = useSearchParams();

  const bgColor = useColorModeValue('gray.50', 'gray.900');
  const textColor = useColorModeValue('gray.700', 'gray.200');
  const subTextColor = useColorModeValue('gray.500', 'gray.400');
  const accentColor = useColorModeValue('blue.500', 'blue.300');
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const glowColor = useColorModeValue('rgba(255,255,255,0.6)', 'rgba(255,255,255,0.3)');
  const patternColor = useColorModeValue('#3182ce', '#63b3ed');

  useEffect(() => {
    // Apply theme immediately based on query params to prevent white flash
    const themeParam = searchParams.get('theme');
    if (themeParam === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
    } else if (themeParam === 'light') {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.colorScheme = 'light';
    }

    // Show content after a brief delay
    const timer = setTimeout(() => {
      setShowContent(true);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchParams]);

  useEffect(() => {
    if (!isLoading) {
      // Simulate progress completion
      const progressTimer = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(progressTimer);
            setTimeout(() => {
              onComplete?.();
            }, 500);
            return 100;
          }
          return prev + Math.random() * 15;
        });
      }, 100);

      return () => clearInterval(progressTimer);
    }
  }, [isLoading, onComplete]);

  return (
    <Box
      position="fixed"
      top="0"
      left="0"
      right="0"
      bottom="0"
      bg={bgColor}
      zIndex={9999}
      display="flex"
      alignItems="center"
      justifyContent="center"
      overflow="hidden"
    >
      {/* <ThemeToggle /> */}
      {/* Background Pattern */}
      <Box
        position="absolute"
        top="0"
        left="0"
        right="0"
        bottom="0"
        opacity="0.05"
        backgroundImage={`radial-gradient(circle at 25% 25%, ${patternColor} 0%, transparent 50%), radial-gradient(circle at 75% 75%, ${patternColor} 0%, transparent 50%)`}
        backgroundSize="200px 200px"
        animation={`${slideIn} 2s ease-out`}
      />

      {/* Main Content */}
      <VStack
        gap={8}
        align="center"
        maxW="400px"
        w="90%"
        animation={showContent ? `${fadeIn} 0.8s ease-out` : 'none'}
        opacity={showContent ? 1 : 0}
      >
        {/* Logo Container */}
        <Box
          position="relative"
          p={8}
          bg={cardBg}
          borderRadius="full"
          boxShadow="0 10px 25px rgba(0,0,0,0.1)"
          animation={`${glow} 2s ease-in-out infinite`}
          border="2px solid"
          borderColor={borderColor}
        >
          <AnimatedCarLogo size={120} color={accentColor} isAnimating={isLoading} />

          {/* Loading Ring */}
          {isLoading && (
            <Box
              position="absolute"
              top="-10px"
              left="-10px"
              right="-10px"
              bottom="-10px"
              border="3px solid"
              borderColor="transparent"
              borderTopColor={accentColor}
              borderRadius="full"
              animation={`${glow} 2s ease-in-out infinite`}
            />
          )}
        </Box>

        {/* App Title */}
        <VStack gap={2} textAlign="center">
          <Text fontSize="2xl" fontWeight="bold" color={textColor} letterSpacing="wide">
            Hits Towing Manager
          </Text>
          <Text fontSize="sm" color={subTextColor} maxW="300px" lineHeight="tall">
            {message}
          </Text>
        </VStack>

        {/* Progress Section */}
        <VStack gap={4} w="100%">
          {/* Progress Bar */}
          <Box w="100%" h="4px" bg={borderColor} borderRadius="full" overflow="hidden" position="relative">
            <Box
              h="100%"
              bg={`linear-gradient(90deg, ${accentColor}, ${accentColor}dd)`}
              borderRadius="full"
              width={`${Math.min(progress, 100)}%`}
              transition="width 0.3s ease-out"
              position="relative"
            >
              {/* Progress Bar Glow */}
              <Box
                position="absolute"
                top="0"
                left="0"
                right="0"
                bottom="0"
                bg={`linear-gradient(90deg, transparent, ${glowColor}, transparent)`}
                animation={`${slideIn} 1.5s ease-in-out infinite`}
              />
            </Box>
          </Box>

          {/* Loading States */}
          <HStack gap={2} opacity={isLoading ? 1 : 0.5}>
            <Spinner size="sm" color={accentColor} />
            <Text fontSize="xs" color={subTextColor}>
              {isLoading ? 'Connecting...' : 'Ready!'}
            </Text>
          </HStack>
        </VStack>

        {/* Features Preview */}
        <VStack
          gap={2}
          opacity={showContent ? 0.7 : 0}
          transition="opacity 0.5s ease-in-out"
          style={{ transitionDelay: '1s' }}
        >
          <HStack gap={4} fontSize="xs" color={subTextColor}>
            <Text>🚗 Tow Management</Text>
            <Text>•</Text>
            <Text>📱 Real-time Updates</Text>
          </HStack>
          <HStack gap={4} fontSize="xs" color={subTextColor}>
            <Text>💬 Live Chat</Text>
            <Text>•</Text>
            <Text>📊 Analytics</Text>
          </HStack>
        </VStack>
      </VStack>

      {/* Bottom Branding */}
      <Box position="absolute" bottom="20px" left="50%" transform="translateX(-50%)" opacity={0.6}>
        <Text fontSize="xs" color={subTextColor} textAlign="center">
          Powered by Advanced Parking Solutions
        </Text>
      </Box>
    </Box>
  );
};
