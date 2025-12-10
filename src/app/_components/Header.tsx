'use client';

import { Box, Container, HStack, Heading, Spacer } from '@chakra-ui/react';

import ChatIcon from './Shared/ChatIcon';
import { ThemeToggle } from './ThemeToggle';
import { useColorModeValue } from '@/components/ui/color-mode';

interface HeaderProps {
  title?: string;
  showThemeToggle?: boolean;
  showChatIcon?: boolean;
  children?: React.ReactNode;
}

export const Header = ({
  title = 'Hits Towing Manager',
  showThemeToggle = true,
  showChatIcon = true,
  children,
}: HeaderProps) => {
  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const titleColor = useColorModeValue('gray.900', 'gray.100');

  return (
    <Box
      as="header"
      bg={bgColor}
      borderBottom="1px"
      borderColor={borderColor}
      shadow="sm"
      position="sticky"
      top="0"
      zIndex="sticky"
    >
      <Container maxW="7xl" py={4}>
        <HStack gap={4} align="center">
          <Heading size="lg" color={titleColor} fontWeight="bold">
            {title}
          </Heading>

          <Spacer />

          {children}


          {showThemeToggle && <ThemeToggle />}
        </HStack>
      </Container>
    </Box>
  );
};
