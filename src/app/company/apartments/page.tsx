'use client';

import { Box, Spinner, VStack } from '@chakra-ui/react';

import dynamic from 'next/dynamic';
import { useColorModeValue } from '@/components/ui/color-mode';

// Dynamic imports for better performance
const PageSEO = dynamic(() => import('@/app/_components/SEO/PageSEO').then(mod => ({ default: mod.PageSEO })), {
  loading: () => null,
  ssr: true
});

const ApartmentsTablePage = dynamic(() => import('@/app/_components/Shared/ApartmentComplexPage').then(mod => ({ default: mod.ApartmentsTablePage })), {
  loading: () => (
    <Box 
      minH="400px" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="lg" color="blue.500" />
        <Box color="gray.600">Loading apartment complexes...</Box>
      </VStack>
    </Box>
  ),
  ssr: false
});

// import PDFDownloadLinkWrapped from "@/app/_components/PDFDownloadWrapper";

// const PDFDownloadLink = dynamic(
//   () => import("@react-pdf/renderer").then((mod) => mod.PDFDownloadLink),
//   { ssr: false }
// );

export default function ViewCosRecords() {
  const bgColor = useColorModeValue('gray.50', 'gray.900');

  return (
    <>
      <PageSEO page="company" />
      <Box bg={bgColor} minH="100vh">
        <Box p={{ md: 8, base:2 }} className=" font-sans">
          <ApartmentsTablePage />
        </Box>
      </Box>
    </>
  );
}
