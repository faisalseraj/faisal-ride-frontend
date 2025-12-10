'use client';

import { Box, Card, CardBody, CardHeader, Grid, Heading, Skeleton, Text } from '@chakra-ui/react';

import { ReactNode } from 'react';
import { useColorModeValue } from '@/components/ui/color-mode';

interface DashboardLayoutProps {
  title: string;
  children: ReactNode;
  isLoading?: boolean;
}

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: ReactNode;
  color?: string;
  isLoading?: boolean;
}

export const StatCard = ({ title, value, subtitle, icon, color = 'blue', isLoading = false }: StatCardProps) => {
  const cardBg = useColorModeValue('white', 'gray.800');
  const titleColor = useColorModeValue('gray.600', 'gray.400');
  const valueColor = useColorModeValue('gray.900', 'gray.100');
  const subtitleColor = useColorModeValue('gray.500', 'gray.400');
  const iconColor = useColorModeValue(`${color}.500`, `${color}.400`);
  const borderColor = useColorModeValue(`${color}.500`, `${color}.400`);

  if (isLoading) {
    return (
      <Card.Root bg={cardBg} shadow="md" borderRadius="xl">
        <CardBody p={6}>
          <Skeleton height="20px" mb={2} />
          <Skeleton height="32px" mb={2} />
          <Skeleton height="16px" width="60%" />
        </CardBody>
      </Card.Root>
    );
  }

  return (
    <Card.Root bg={cardBg} shadow="md" borderRadius="xl" borderLeft={`4px solid`} borderLeftColor={borderColor}>
      <CardBody p={6}>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Text fontSize="sm" color={titleColor} fontWeight="medium">
            {title}
          </Text>
          {icon && <Box color={iconColor}>{icon}</Box>}
        </Box>
        <Heading size="lg" color={valueColor} mb={1}>
          {value}
        </Heading>
        {subtitle && (
          <Text fontSize="sm" color={subtitleColor}>
            {subtitle}
          </Text>
        )}
      </CardBody>
    </Card.Root>
  );
};

export const ChartCard = ({ title, children, isLoading = false }: { title: string; children: ReactNode; isLoading?: boolean }) => {
  const cardBg = useColorModeValue('white', 'gray.800');
  const titleColor = useColorModeValue('gray.900', 'gray.100');
  const bodyColor = useColorModeValue('gray.900', 'gray.100');

  if (isLoading) {
    return (
      <Card.Root bg={cardBg} shadow="md" borderRadius="xl">
        <CardHeader>
          <Skeleton height="24px" width="200px" />
        </CardHeader>
        <CardBody>
          <Skeleton height="300px" />
        </CardBody>
      </Card.Root>
    );
  }

  return (
    <Card.Root bg={cardBg} shadow="md" borderRadius="xl" color={bodyColor}>
      <CardHeader>
        <Heading size="md" fontWeight="semibold" color={titleColor}>
          {title}
        </Heading>
      </CardHeader>
      <CardBody color={bodyColor}>
        {children}
      </CardBody>
    </Card.Root>
  );
};

export const DashboardLayout = ({ title, children, isLoading = false }: DashboardLayoutProps) => {
  const bgColor = useColorModeValue('gray.50', 'gray.900');
  const titleColor = useColorModeValue('gray.900', 'gray.100');

  return (
    <Box p={8} bg={bgColor} minH="100vh">
      <Heading mb={8} fontSize="2xl" fontWeight="bold" color={titleColor}>
        {title}
      </Heading>
      {isLoading ? (
        <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }} gap={6} mb={8}>
          {Array.from({ length: 8 }).map((_, i) => (
            <StatCard key={i+new Date().toISOString()} title="" value="" isLoading />
          ))}
        </Grid>
      ) : (
        children
      )}
    </Box>
  );
};
