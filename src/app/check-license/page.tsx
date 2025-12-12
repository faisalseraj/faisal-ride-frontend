'use client';

import { Box, HStack, Heading, Spinner, VStack } from '@chakra-ui/react';
import { useScanOCRChatGPT, useScanOCRGemini, useScanOCRGoogle, useScanOCRxAI } from '../_hooks/useAIOCR';

import dynamic from 'next/dynamic';
import { toaster } from '@/components/ui/toaster';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

// Dynamic imports for better performance
const PageSEO = dynamic(() => import('../_components/SEO/PageSEO').then(mod => ({ default: mod.PageSEO })), {
  loading: () => null,
  ssr: true
});

const ButtonComponent = dynamic(() => import('@/components/Buttons/Button'), {
  loading: () => (
    <Box h="40px" w="150px" bg="gray.200" borderRadius="md" />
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

const LicensePlateResultList = dynamic(() => import('../_components/Upload/LicensePlateResult').then(mod => ({ default: mod.LicensePlateResultList })), {
  loading: () => (
    <Box 
      minH="200px" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="lg" color="blue.500" />
        <Box color="gray.600">Loading results...</Box>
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
  // const [result, setResult] = useState<any>({});
  const [isOpen, setIsOpen] = useState<any>(false);
  const [aiResult, setAIResult] = useState<any>([]);
  // const [availableNumberPlates, setAvailableNumberPlates] = useState<any>({});

  const { ocrScanningForLicensePlateWithCHATGPT, isLoadingChatGpt } = useScanOCRChatGPT();
  const { ocrScanningForLicensePlateWithGemini, isLoadingGemini } = useScanOCRGemini();

  const { ocrScanningForLicensePlateWithxAI, isLoadingxAI } = useScanOCRxAI();
  const { handleUploadLicencesImages, result, isLoading } = useScanOCRGoogle();
  const [active, setActiveApartment] = useState<any>();
  const handleSelectApartment = (value: any) => {
    setActiveApartment(value);
  };
  const handleFormSubmit = async (e: any, type: 'default' | 'chatgpt' | 'gemini' | 'xAi', files: File[]) => {
    e.preventDefault();
    if (files.length === 0) {
      toaster.create({
        title: 'Error',
        description: 'Please select at least one file',
        type: 'error',
      });
      return;
    }

    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));

    try {
      if (type === 'default') {
        await handleUploadLicencesImages({ formData, id: active });
        setIsOpen(true);
      }
      //  else if (type === 'chatgpt') {
      //   const chatGPTResponse: any = await ocrScanningForLicensePlateWithCHATGPT(formData);
      //   setAIResult(chatGPTResponse);
      //   setResult({
      //     plates: chatGPTResponse?.response?.map((it: any) => ({
      //       plate: it.license_plate,
      //     })),
      //   });
      // } else if (type === 'gemini') {
      //   const geminiResponse: any = await ocrScanningForLicensePlateWithGemini(formData);
      //   setAIResult(geminiResponse);
      //   setResult({
      //     plates: geminiResponse?.response?.map((it: any) => ({
      //       plate: it.license_plate,
      //     })),
      //   });
      // } else if (type === 'xAi') {
      //   const xAiResponse: any = await ocrScanningForLicensePlateWithxAI(formData);
      //   setAIResult(xAiResponse);
      //   setResult({
      //     plates: xAiResponse?.response?.map((it: any) => ({
      //       plate: it.license_plate,
      //     })),
      //   });
      // }
    } catch (error) {
      // setResult('Error uploading image');
    }
  };
  const bgColor = useColorModeValue('gray.50', 'gray.900');

  return (
    <>
      <PageSEO page="check-license" />
      <Box bg={bgColor} minH="100vh">
        <Box p={{ md: 8, base: 2 }} className="font-sans">
          <LicenseTable {...{ handleSelectApartment }} />
      {/* {open && (
        <OcrResultsGridModal
          onOpenChange={() => setIsOpen(false)}
          aiResult={aiResult}
          availableNumberPlates={availableNumberPlates}
        />
      )} */}

      {result?.response && (
        <Box bg="white" color={'black'} p={4} mt={8} borderRadius="md" shadow="sm">
          <HStack justifyContent={'space-between'}>
            <ButtonComponent
              bg="gray.500 !important"
              onClick={() => {
                setIsOpen(true);
              }}
            >
              Show Previous Result
            </ButtonComponent>
          </HStack>
          {/* <Wrap mt={4} spaceX={2}>
            {result?.plates?.map((plate: any) => {
              const isAvailable = availableNumberPlates?.find(
                (numberPlate: any) => numberPlate.toLowerCase() === plate?.plate?.toLowerCase()
              );
              return (
                <Badge key={plate?.plate} variant="solid" p={2} colorPalette={isAvailable ? 'green' : 'red'} fontSize={'md'}>
                  {isAvailable ? <MdCheck /> : <RxCross2 />}
                  {plate?.plate}
                </Badge>
              );
            })}
          </Wrap> */}
        </Box>
      )}

      <UploadPage
        // result={result}
        handleFormSubmit={handleFormSubmit}
        isLoading={isLoading}
        // setAIResult={setAIResult}
        // setResult={setResult}
        // availableNumberPlates={availableNumberPlates}
      />

      {result?.response && isOpen ? (
        <LicensePlateResultList onHide={() => setIsOpen(false)} results={result?.response ?? []} />
      ) : null}
        </Box>
      </Box>
    </>
  );
}
