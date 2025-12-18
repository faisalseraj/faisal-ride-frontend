'use client';

import { Badge, BadgeProps } from '@chakra-ui/react';

interface StatusBadgeProps extends BadgeProps {
  status: 'scheduled' | 'active' | 'completed' | 'cancelled' | 'full' | 'pending' | 'confirmed' | 'rejected';
}

const statusColorMap: Record<string, { bg: string; color: string }> = {
  scheduled: { bg: 'blue.100', color: 'blue.800' },
  active: { bg: 'green.100', color: 'green.800' },
  completed: { bg: 'gray.100', color: 'gray.800' },
  cancelled: { bg: 'red.100', color: 'red.800' },
  full: { bg: 'orange.100', color: 'orange.800' },
  pending: { bg: 'orange.100 dark:bg-orange-900/40', color: 'orange.700 dark:orange-300' },
  confirmed: { bg: 'green.100 dark:bg-green-900/40', color: 'green.700 dark:green-300' },
  rejected: { bg: 'red.100 dark:bg-red-900/40', color: 'red.700 dark:red-300' },
};

export const StatusBadge = ({ 
  status, 
  px = 4, 
  py = 2, 
  borderRadius = 'full',
  fontSize = 'sm',
  fontWeight = '700',
  boxShadow = '0 2px 8px rgba(0,0,0,0.1)',
  textTransform = 'capitalize',
  ...props 
}: StatusBadgeProps) => {
  const colors = statusColorMap[status] || statusColorMap.scheduled;

  return (
    <Badge
      px={px}
      py={py}
      borderRadius={borderRadius}
      fontSize={fontSize}
      fontWeight={fontWeight}
      bg={colors.bg}
      color={colors.color}
      boxShadow={boxShadow}
      textTransform={textTransform}
      {...props}
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  );
};

