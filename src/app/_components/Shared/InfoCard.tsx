'use client';

import { Box, HStack, Text, BoxProps } from '@chakra-ui/react';
import { LucideIcon } from 'lucide-react';
import { ReactNode } from 'react';

interface InfoCardProps extends Omit<BoxProps, 'bg'> {
  icon: LucideIcon;
  label: string;
  value: string | ReactNode;
  colorScheme?: 'blue' | 'purple' | 'green' | 'orange';
  iconSize?: number;
}

const colorSchemeMap = {
  blue: {
    bg: 'gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/30 dark:to-cyan-900/30',
    border: 'blue.200 dark:blue-700',
    iconBg: 'blue.100 dark:bg-blue-800',
    iconColor: 'blue.600 dark:blue-300',
    labelColor: 'blue.600 dark:blue-300',
    valueColor: 'blue.900 dark:blue-100',
    shadow: '0 2px 8px rgba(59, 130, 246, 0.15)',
    hoverShadow: '0 4px 12px rgba(59, 130, 246, 0.25)',
  },
  purple: {
    bg: 'gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/30 dark:to-pink-900/30',
    border: 'purple.200 dark:purple-700',
    iconBg: 'purple.100 dark:bg-purple-800',
    iconColor: 'purple.600 dark:purple-300',
    labelColor: 'purple.600 dark:purple-300',
    valueColor: 'purple.900 dark:purple-100',
    shadow: '0 2px 8px rgba(168, 85, 247, 0.15)',
    hoverShadow: '0 4px 12px rgba(168, 85, 247, 0.25)',
  },
  green: {
    bg: 'gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/30',
    border: 'green.200 dark:green-700',
    iconBg: 'green.100 dark:bg-green-800',
    iconColor: 'green.600 dark:green-300',
    labelColor: 'green.600 dark:green-300',
    valueColor: 'green.900 dark:green-100',
    shadow: '0 2px 8px rgba(34, 197, 94, 0.15)',
    hoverShadow: '0 4px 12px rgba(34, 197, 94, 0.25)',
  },
  orange: {
    bg: 'gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/30 dark:to-amber-900/30',
    border: 'orange.200 dark:orange-700',
    iconBg: 'orange.100 dark:bg-orange-800',
    iconColor: 'orange.600 dark:orange-300',
    labelColor: 'orange.600 dark:orange-300',
    valueColor: 'orange.900 dark:orange-100',
    shadow: '0 2px 8px rgba(249, 115, 22, 0.15)',
    hoverShadow: '0 4px 12px rgba(249, 115, 22, 0.25)',
  },
};

export const InfoCard = ({
  icon: Icon,
  label,
  value,
  colorScheme = 'blue',
  iconSize = 18,
  p = 4,
  borderRadius = 'xl',
  ...props
}: InfoCardProps) => {
  const colors = colorSchemeMap[colorScheme];

  return (
    <Box
      p={p}
      borderRadius={borderRadius}
      bg={colors.bg}
      borderWidth="1px"
      borderColor={colors.border}
      boxShadow={colors.shadow}
      _hover={{ transform: 'translateY(-2px)', boxShadow: colors.hoverShadow }}
      transition="all 0.2s"
      {...props}
    >
      <HStack gap={2} mb={2}>
        <Box p={2} borderRadius="lg" bg={colors.iconBg}>
          <Icon size={iconSize} color={colors.iconColor} />
        </Box>
        <Text fontSize="xs" fontWeight="700" color={colors.labelColor} letterSpacing="wide">
          {label}
        </Text>
      </HStack>
      {typeof value === 'string' ? (
        <Text fontWeight="700" fontSize="md" color={colors.valueColor}>
          {value}
        </Text>
      ) : (
        value
      )}
    </Box>
  );
};

