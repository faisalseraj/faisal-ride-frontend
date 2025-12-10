'use client';

import { Box, Container, HStack, Text, VStack, useBreakpointValue } from '@chakra-ui/react';

import dynamic from 'next/dynamic';
import { useColorModeValue } from '@/components/ui/color-mode';

// Dynamic imports for better performance
const ThemeToggle = dynamic(() => import('./ThemeToggle').then(mod => ({ default: mod.ThemeToggle })), {
  loading: () => (
    <Box w="32px" h="32px" bg="gray.200" borderRadius="md" />
  ),
  ssr: false
});

interface ConsistentFooterProps {
  showThemeToggle?: boolean;
  children?: React.ReactNode;
}

// Get version from package.json
const getAppVersion = (): string => {
  // In a real app, this would be injected at build time
  // For now, we'll use a static version that can be updated
  return process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0';
};

// Get build date
const getBuildDate = (): string => {
  return process.env.NEXT_PUBLIC_BUILD_DATE || new Date().toISOString().split('T')[0];
};

const ConsistentFooter = ({ 
  showThemeToggle = true, 
  children 
}: ConsistentFooterProps) => {
  const bgColor = useColorModeValue('gray.50', 'gray.900');
  const textColor = useColorModeValue('gray.600', 'gray.400');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  
  const isMobile = useBreakpointValue({ base: true, md: false });
  const version = getAppVersion();
  const buildDate = getBuildDate();

  return (
    <Box
      as="footer"
      bg={bgColor}
      borderTop="1px solid"
      borderColor={borderColor}
      py={{ base: 2, md: 4 }}
      px={{ base: 2, md: 4 }}
      mt="auto"
    >
      <Container maxW="container.xl">
        {isMobile ? (
          // Mobile: Compact single-line layout
          <VStack gap={1} align="center">
            <Text
              fontSize="xs"
              color={textColor}
              textAlign="center"
              lineHeight="shorter"
            >
              © {new Date().getFullYear()} Hits Towing Manager
            </Text>
            <Text
              fontSize="xs"
              color={textColor}
              opacity={0.6}
              textAlign="center"
            >
              v{version} • Towing management made simple
            </Text>
          </VStack>
        ) : (
          // Desktop: Full layout with all elements
          <VStack gap={3}>
            {/* Main footer content */}
            <HStack
              justify="space-between"
              align="center"
              w="full"
              flexWrap="wrap"
              gap={4}
            >
              {/* Left side - Copyright */}
              <Text
                fontSize="sm"
                color={textColor}
                textAlign="left"
              >
                © {new Date().getFullYear()} Hits Towing Manager. All rights reserved.
              </Text>

              {/* Center - Version info */}
              <VStack gap={1} align="center">
                <Text
                  fontSize="xs"
                  color={textColor}
                  opacity={0.8}
                >
                  Version {version}
                </Text>
                <Text
                  fontSize="xs"
                  color={textColor}
                  opacity={0.6}
                >
                  {/* Built {buildDate} */}
                </Text>
              </VStack>

              {/* Right side - Theme toggle or custom content */}
              {children}
            </HStack>

            {/* Additional info */}
            <Text
              fontSize="xs"
              color={textColor}
              opacity={0.6}
              textAlign="center"
            >
              Towing management made simple and efficient
            </Text>
          </VStack>
        )}
      </Container>
    </Box>
  );
};

export default ConsistentFooter;
