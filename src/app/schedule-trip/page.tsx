'use client';

import { Box, Container } from '@chakra-ui/react';

import { TripScheduleWizard } from '../_components/Trips/TripScheduleWizard';
import { useColorModeValue } from '@/components/ui/color-mode';

export default function ScheduleTripPage() {
  const bgColor = useColorModeValue('gray.50', 'gray.900');

  return (
    <Box minH="100vh" bg={bgColor}>
      <Container maxW="6xl" py={{ base: 4, md: 8 }}>
        <TripScheduleWizard />
      </Container>
    </Box>
  );
}

