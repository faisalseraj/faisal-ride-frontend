'use client';

import { Badge, Box, HStack, Heading, Image, Stack, Text, VStack } from '@chakra-ui/react';
import { DialogBody, DialogFooter } from '@/components/ui/dialog';

import ButtonComponent from '@/components/Buttons/Button';
import DialogComponent from '@/components/Modal/DialogComponent';
import React from 'react';
import { useColorModeValue } from '@/components/ui/color-mode';

export interface LicensePlateResultAfterScan {
  filename: string;
  ocr_results: [
    {
      plate_text: string;
      confidence: number;
      box: number[];
      id: string;
      original_image_base64: string;
      cropped_plate_base64: string;
    }
  ];
  annotated_image_base64: string;
  error: string;
}
[];

interface Props {
  results: LicensePlateResultAfterScan[];
  onHide: () => void;
  onTow: () => void;
  isLoading: boolean;
}

export const CroppedImages: React.FC<Props> = ({ results, onHide, onTow, isLoading }) => {
  const borderColor = useColorModeValue('gray.200', 'gray.600')
  const badgeColor = useColorModeValue('green', 'red')
  return (
    <DialogComponent
      size="xl"
      isOpen={results.length > 0}
      onOpenChange={() => {
        onHide();
      }}
      title={'License plate crop results Summary '}
    >
      <DialogBody>
        <Stack gap={4}>
          {results.map((result) => (
            <Box
              key={result.filename}
              p={4}
              borderWidth="1px"
              borderRadius="lg"
              borderColor={borderColor}
            >
              <HStack justifyContent="space-between" alignItems="center">
                <Heading size="md" fontWeight="semibold">
                  {result.filename}
                </Heading>
                <Badge colorPalette={result.ocr_results.some((ocr_result) => ocr_result.confidence > 0.5) ? badgeColor : 'red'}>
                  {result.ocr_results.some((ocr_result) => ocr_result.confidence > 0.7) ? 'Pass' : 'Fail'}
                </Badge>
              </HStack>
              <VStack align="start" gap={2} pt={2}>
                {result.ocr_results.map((ocr_result, index) => (
                  <Box key={index}>
                    <Text>
                      <Text as="span" fontWeight="semibold">
                        Plate Text:{' '}
                      </Text>
                      {ocr_result.plate_text}
                    </Text>
                    <Text>
                      <Text as="span" fontWeight="semibold">
                        Confidence:{' '}
                      </Text>
                      {(Math.round(ocr_result.confidence * 10) / 10).toFixed(1)}
                    </Text>
                    <Image w="150px" src={`data:image/png;base64,${ocr_result.cropped_plate_base64}`} />
                  </Box>
                ))}
              </VStack>
            </Box>
          ))}
        </Stack>
      </DialogBody>
      <DialogFooter>
        <ButtonComponent disabled={results?.[0]?.ocr_results[0]?.confidence < 0.7} isLoading={isLoading} onClick={onTow}>
          Tow vehicle(s)
        </ButtonComponent>
      </DialogFooter>
    </DialogComponent>
  );
};
