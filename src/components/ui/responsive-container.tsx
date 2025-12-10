'use client';

import { Container, ContainerProps } from '@chakra-ui/react';

import React from 'react';

interface ResponsiveContainerProps extends ContainerProps {
  children: React.ReactNode;
}

export const ResponsiveContainer: React.FC<ResponsiveContainerProps> = ({
  children,
  ...props
}) => {
  return (
    <Container
      maxW={{ base: '100%', sm: 'container.sm', md: 'container.lg', lg: 'container.xl' }}
      px={{ base: 4, sm: 6, md: 8, lg: 12 }}
      py={{ base: 4, sm: 6, md: 8, lg: 12 }}
      mx="auto"
      {...props}
    >
      {children}
    </Container>
  );
};
