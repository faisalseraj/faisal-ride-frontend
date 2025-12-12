'use client';

import { Text, TextProps } from '@chakra-ui/react';

import { useColorModeValue } from '@/components/ui/color-mode';

interface DashboardTextProps extends TextProps {
  variant?: 'primary' | 'secondary' | 'muted' | 'success' | 'warning' | 'error';
}

export const DashboardText = ({ variant = 'primary', ...props }: DashboardTextProps) => {
  const getColor = () => {
    switch (variant) {
      case 'primary':
        return useColorModeValue('gray.900', 'gray.100');
      case 'secondary':
        return useColorModeValue('gray.700', 'gray.300');
      case 'muted':
        return useColorModeValue('gray.500', 'gray.400');
      case 'success':
        return useColorModeValue('success.600', 'success.400');
      case 'warning':
        return useColorModeValue('warning.600', 'warning.400');
      case 'error':
        return useColorModeValue('error.600', 'error.400');
      default:
        return useColorModeValue('gray.900', 'gray.100');
    }
  };

  return <Text color={getColor()} {...props} />;
};

export const DashboardHeading = ({ children, ...props }: { children: React.ReactNode } & TextProps) => (
  <DashboardText variant="primary" fontWeight="medium" fontSize="sm" {...props}>
    {children}
  </DashboardText>
);

export const DashboardSubtext = ({ children, ...props }: { children: React.ReactNode } & TextProps) => (
  <DashboardText variant="muted" fontSize="xs" {...props}>
    {children}
  </DashboardText>
);
