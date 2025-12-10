'use client';

import { Badge, Box, HStack, Image, Stack, Text, VStack } from '@chakra-ui/react';
import { CheckCircle, Square, StopCircle } from 'lucide-react';
import React, { useMemo } from 'react';

import ButtonComponent from '@/components/Buttons/Button';
import CustomTabs from '@/components/ui/tabs';
import { DialogBody } from '@/components/ui/dialog';
import DialogComponent from '@/components/Modal/DialogComponent';
import { bufferToBase64 } from '@/app/_utils/image';
import { useColorModeValue } from '@/components/ui/color-mode';

export interface LicensePlateResultAfterScan {
  imageId: string;
  text: string;
  ocrText: string;
  ocr2Text: string;
  scoring: number;
  matchedContent: string;
  case: 'positive' | 'negative';
  plateNumber: string | null;
  existsIn: 'Apartment' | 'LicensePool' | null;
  buffer: {
    buffer: Buffer;
    croppedImage?: any;
  };
  additionalInfo?: {
    ocr?: string;
    reasoningTool?: string;
  };
}

interface Props {
  results: LicensePlateResultAfterScan[];
  onHide: () => void;
}
const Content = ({ results, showReport }: { results: LicensePlateResultAfterScan[]; showReport: boolean }) => {
  const borderColor = useColorModeValue('gray.100', 'gray.200');

  return (
    <Box border="1px solid" borderColor={borderColor} borderRadius="xl" p={6} overflowY="auto">
      <VStack gap={4} align="stretch">
        {results.map((result, idx) => {
          return (
            <Box
              key={`${result.imageId}-${idx}2`}
              borderWidth="1px"
              borderRadius="lg"
              p={4}
              // bg={useColorModeValue('gray.50', 'gray.700')}
            >
              <HStack justifyContent="space-between" mb={2} alignItems={'flex-start'}>
                {/* <Text fontWeight="medium">Image:</Text> */}
                <Image w={'150px'} src={`data:image/png;base64,${result?.buffer?.croppedImage as any}`} alt="image" />
              </HStack>
              <HStack justifyContent="space-between" mb={2} alignItems={'flex-start'}>
                {/* <Text fontWeight="medium">Image:</Text> */}
                <Image src={`data:image/png;base64,${bufferToBase64(result?.buffer?.buffer as any)}`} alt="image" />
              </HStack>

              <HStack justifyContent="space-between" mb={2}>
                <Text fontWeight="medium">OCRs Detected Text:</Text>
                <Text dangerouslySetInnerHTML={{ __html: result?.ocrText?.replaceAll('&', '<br/>') || '-' }} />
              </HStack>
              {result?.ocr2Text ? (
                <HStack justifyContent="space-between" mb={2}>
                  <Text fontWeight="medium">Open AI OCRs Detected Text:</Text>
                  <Text dangerouslySetInnerHTML={{ __html: result?.ocr2Text || '-' }} />
                </HStack>
              ) : null}
              {result.matchedContent ? (
                <HStack justifyContent="space-between" mb={2}>
                  <Text fontWeight="medium">License Number from the Detected Text:</Text>
                  <Text>{result.matchedContent || 'Not Found'}</Text>
                </HStack>
              ) : null}
              <HStack justifyContent="space-between" mb={2}>
                <Text fontWeight="medium">Plate Number from the Apartment complex:</Text>
                <Text>{result.plateNumber || 'Not Found'}</Text>
              </HStack>

              <HStack justifyContent="space-between" mb={2}>
                <Text fontWeight="medium">Source:</Text>
                <Text>{result.existsIn || 'N/A'}</Text>
              </HStack>

              <HStack justifyContent="space-between" mb={2}>
                <Text fontWeight="medium">Score:</Text>
                <Badge colorPalette={result.scoring >= 9 ? 'green' : 'red'} px={2} borderRadius="md">
                  {result.scoring.toFixed(1)}
                </Badge>
              </HStack>

              <HStack justifyContent="space-between" mb={2}>
                <Text fontWeight="medium">Primary OCR tool:</Text>
                <Text textTransform={'capitalize'}>{result.additionalInfo?.ocr}</Text>
              </HStack>

              <HStack justifyContent="space-between" mb={2}>
                <Text fontWeight="medium">Reasoning AI tool:</Text>
                <Text textTransform={'capitalize'}>{result.additionalInfo?.reasoningTool}</Text>
              </HStack>

              <Box border={'1px solid gray'} my={3} />
              <HStack alignItems={'flex-start'} justifyContent="space-between">
                <Text fontWeight="medium">Result:</Text>
                <Stack alignItems={'flex-end'}>
                  <Badge variant="subtle" colorPalette={result.case === 'positive' ? 'green' : 'red'}>
                    {result.case}
                  </Badge>
                  {showReport ? (
                    <HStack>
                      <ButtonComponent size={'xs'}>Report</ButtonComponent>
                      <ButtonComponent size={'xs'}>Tow</ButtonComponent>
                    </HStack>
                  ) : null}
                </Stack>
              </HStack>
            </Box>
          );
        })}
      </VStack>
    </Box>
  );
};
export const LicensePlateResultList: React.FC<Props> = ({ results, onHide }) => {
  const bg = useColorModeValue('white', 'gray.200');

  const passed = useMemo(() => results.filter((result) => result.case === 'positive'), []);
  const failed = useMemo(() => results.filter((result) => result.case === 'negative'), []);

  return (
    <DialogComponent
      size="xl"
      isOpen={results.length > 0}
      onOpenChange={() => {
        onHide();
      }}
      title={'License Plate Scan Results Summary '}
    >
      <DialogBody>
        <CustomTabs
          items={[
            ...(failed?.length === 0
              ? []
              : [
                  {
                    disabled: failed?.length === 0,
                    content: <Content results={failed} showReport={true} />,
                    title: 'Not Found in Apartment Complex',
                    value: 'Not Found in Apartment Complex',
                    icon: <StopCircle />,
                  },
                ]),
            ...(passed?.length === 0
              ? []
              : [
                  {
                    disabled: passed?.length === 0,
                    content: <Content results={passed} showReport={false} />,
                    title: 'Found in Apartment Complex',
                    value: 'Found in Apartment Complex',
                    icon: <CheckCircle />,
                  },
                ]),
          ]}
        />
      </DialogBody>
    </DialogComponent>
  );
};
