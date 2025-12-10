'use client';

import { Box, HStack, Text, VStack, useBreakpointValue } from '@chakra-ui/react';

import { useColorModeValue } from '@/components/ui/color-mode';

interface AuthFooterProps {
  showThemeToggle?: boolean;
  children?: React.ReactNode;
}

// Get version from package.json
const getAppVersion = (): string => {
  return process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0';
};

// Get build date
const getBuildDate = (): string => {
  return process.env.NEXT_PUBLIC_BUILD_DATE || new Date().toISOString().split('T')[0];
};

const AuthFooter = ({ showThemeToggle = true, children }: AuthFooterProps) => {
  const textColor = useColorModeValue('gray.500', 'gray.400');
  const mutedTextColor = useColorModeValue('gray.400', 'gray.500');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const themeToggleBg = useColorModeValue('gray.100', 'gray.700');
  const isMobile = useBreakpointValue({ base: true, md: false });
  const version = getAppVersion();
  const buildDate = getBuildDate();

  return (
    <Box as="footer" borderTop="1px solid" borderColor={borderColor} py={4} px={6} w={'100%'} bg="transparent">
      <VStack gap={2}>
        {/* Main footer content */}
        <HStack justify="space-between" align="center" w="full" flexWrap="wrap" gap={2}>
          {/* Left side - Copyright */}
          <Text fontSize="xs" color={textColor} textAlign={isMobile ? 'center' : 'left'} fontWeight="500">
            © {new Date().getFullYear()} Hits Towing Manager
          </Text>

          {/* Center - Version info */}
          <VStack gap={0} align="center">
            <Text fontSize="2xs" color={mutedTextColor} opacity={0.8}>
              v{version}
            </Text>
            <Text fontSize="2xs" color={mutedTextColor} opacity={0.6}>
              {buildDate}
            </Text>
          </VStack>

          {/* Right side - Theme toggle or custom content */}
          <HStack gap={2}>
            {children}
            {showThemeToggle && (
              <Box
                w="24px"
                h="24px"
                borderRadius="md"
                bg={themeToggleBg}
                display="flex"
                alignItems="center"
                justifyContent="center"
              >
                <Text fontSize="2xs" color={textColor}>
                  🌓
                </Text>
              </Box>
            )}
          </HStack>
        </HStack>

        {/* Additional info */}
        <Text fontSize="2xs" color={mutedTextColor} opacity={0.6} textAlign="center" fontWeight="400">
          Secure parking management platform
        </Text>
      </VStack>
    </Box>
  );
};

export default AuthFooter;
