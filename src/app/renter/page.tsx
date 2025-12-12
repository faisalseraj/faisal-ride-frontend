'use client';

import { Badge, Box, HStack, Heading, Spinner, VStack, Wrap } from '@chakra-ui/react';
import { Check, X } from 'lucide-react';

import dynamic from 'next/dynamic';
import { useState } from 'react';

// Dynamic imports for better performance
const PageSEO = dynamic(() => import('../_components/SEO/PageSEO').then(mod => ({ default: mod.PageSEO })), {
  loading: () => null,
  ssr: true
});

const ButtonComponent = dynamic(() => import('@/components/Buttons/Button'), {
  loading: () => (
    <Box h="40px" w="200px" bg="gray.200" borderRadius="md" />
  ),
  ssr: false
});

const LicenseTable = dynamic(() => import('@/app/_components/Shared/LicenseNumber').then(mod => ({ default: mod.LicenseTable })), {
  loading: () => (
    <Box 
      minH="200px" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="lg" color="blue.500" />
        <Box color="gray.600">Loading license table...</Box>
      </VStack>
    </Box>
  ),
  ssr: false
});

const OcrResultsGridModal = dynamic(() => import('@/app/_components/Upload/ResultPreview').then(mod => ({ default: mod.OcrResultsGridModal })), {
  loading: () => (
    <Box 
      minH="200px" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="lg" color="blue.500" />
        <Box color="gray.600">Loading results modal...</Box>
      </VStack>
    </Box>
  ),
  ssr: false
});

const UploadPage = dynamic(() => import('@/app/_components/Upload/UploadImage'), {
  loading: () => (
    <Box 
      minH="300px" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="lg" color="blue.500" />
        <Box color="gray.600">Loading upload interface...</Box>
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

export default function Checklicense() {
  const [result, setResult] = useState<any>({});
  const [open, setIsOpen] = useState<any>(false);
  const [aiResult, setAIResult] = useState<any>([]);
  const [availableNumberPlates, setAvailableNumberPlates] = useState<any>({});
  return (  
    <>
      <PageSEO page="renter" />
      
    <Box p={{ md: 8, base:2 }} className="font-sans">
  
      <LicenseTable />
      {open && (
        <OcrResultsGridModal
          onOpenChange={() => setIsOpen(false)}
          aiResult={aiResult}
          availableNumberPlates={availableNumberPlates}
        />
      )}

      {result?.plates?.length > 0 && (
        <Box bg="white" color={'black'} p={4} borderRadius="md" shadow="sm">
          <HStack justifyContent={'space-between'}>
            <Heading fontSize={'lg'}>Scanned Number Plates</Heading>
            <ButtonComponent
              bg="gray.500 !important"
              onClick={() => {
                setIsOpen(true);
              }}
            >
              Show Detailed Preview
            </ButtonComponent>
          </HStack>
          <Wrap mt={4} spaceX={2}>
            {result?.plates?.map((plate: any) => {
              const isAvailable = availableNumberPlates?.find(
                (numberPlate: any) => numberPlate.toLowerCase() === plate?.plate?.toLowerCase()
              );
              return (
                <Badge key={plate?.plate} variant="solid" p={2} colorPalette={isAvailable ? 'green' : 'red'} fontSize={'md'}>
                  {isAvailable ? <Check /> : <X />}
                  {plate?.plate}
                </Badge>
              );
            })}
          </Wrap>
        </Box>
      )}
      <UploadPage
        result={result}
        setAIResult={setAIResult}
        setResult={setResult}
        availableNumberPlates={availableNumberPlates}
      />
    </Box>
    </>
  );
}
