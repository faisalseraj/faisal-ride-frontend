'use client';

import { Box, Skeleton, Spinner, VStack } from '@chakra-ui/react';

import dynamic from 'next/dynamic';
import { useSelf } from '@/app/_hooks/useSelf';
import { useState } from 'react';

// Dynamic imports for better performance
const PageSEO = dynamic(() => import('@/app/_components/SEO/PageSEO').then(mod => ({ default: mod.PageSEO })), {
  loading: () => null,
  ssr: true
});

const BookParkingSpace = dynamic(() => import('@/app/_components/BookParking/CreateNewBooking').then(mod => ({ default: mod.BookParkingSpace })), {
  loading: () => (
    <Box 
      minH="400px" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="lg" color="blue.500" />
        <Box color="gray.600">Loading booking form...</Box>
      </VStack>
    </Box>
  ),
  ssr: false
});

const BookRequest = () => {
  //   const [towRequestIndex, setTowRequestIndex] = useState<number>(-1);
  const { self, selfLoading } = useSelf();
  const [time, setTime] = useState(new Date().toISOString())

  if (selfLoading) {
    return (
      <>
        <PageSEO page="book-parking" />
        <VStack align="stretch">
          {[...Array(3).keys()].map((i) => (
            <Box key={i} padding={4} borderRadius="md" backgroundColor="gray.50">
              <Skeleton height="200px" />
              <Skeleton height="200px" />
              <Skeleton height="200px" />
            </Box>
          ))}
        </VStack>
      </>
    );
  }

  const afterSubmit = () => {
    setTime(new Date().toISOString())
  };

  return (
    <>
      <PageSEO page="book-parking" />
      <VStack align="stretch">
        <BookParkingSpace key={time} afterSubmit={afterSubmit} />
      </VStack>
    </>
  );
};
export default BookRequest;
