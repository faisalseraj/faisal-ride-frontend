'use client';

import { Moon, Sun } from 'lucide-react';
import { useColorMode, useColorModeValue } from '@/components/ui/color-mode';

import { IconButton } from '@chakra-ui/react';

interface ThemeToggleProps {
  size?:   any;
  variant?: 'ghost' | 'outline' | 'solid';
}

export const ThemeToggle = ({
  size = 'md',
  variant = 'ghost',
}: ThemeToggleProps) => {
  const { colorMode, toggleColorMode } = useColorMode();
  const isDark = colorMode === 'dark';

  const iconColor = useColorModeValue('gray.600', 'gray.300');
  const hoverBg = useColorModeValue('gray.100', 'white');
  const bg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.600');

  return (
    <IconButton
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      onClick={toggleColorMode}
      size={size}
      variant={variant}
      color={iconColor}
      bg={variant === 'solid' ? bg : 'transparent'}
      borderColor={variant === 'outline' ? borderColor : 'transparent'}
      _hover={{
        bg: hoverBg,
        transform: 'scale(1.05)',
      }}
      _active={{
        transform: 'scale(0.95)',
      }}
      transition="all 0.2s ease-in-out"
      borderRadius="full"
      boxShadow="sm"
    >
      {isDark ? <Sun size={20} /> : <Moon size={20} />}
    </IconButton>
  );
};

export default ThemeToggle;
