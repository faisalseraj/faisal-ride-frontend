'use client';

import { Box, Center, Flex, HStack, Text, VStack } from '@chakra-ui/react';

import { CircleLoader } from 'react-spinners';
import InputComponentControlled from '@/components/Inputs/CustomInputFieldControlled';
import React from 'react';
import { States } from '../Shared/States';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useFormContext } from 'react-hook-form';
import { useHandleLicensePlateCrop } from '@/app/_hooks/useLicensePlateCrop';

export const BookParkingForm = React.memo(function BookParkingForm({ data }: { data: any }) {
  const { setValue, watch } = useFormContext();
  const { onFileUploadComplete, isLoading, time } = useHandleLicensePlateCrop();

  // Theme colors
  const containerBg = useColorModeValue('gray.50', 'gray.800');
  const cardBg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('blue.400', 'blue.500');
  const titleColor = useColorModeValue('gray.900', 'gray.100');

  return (
    <Box mt={4} p={4} bg={containerBg} rounded="lg" my={3}>
      <Flex
        mt={4}
        w="100%"
        flexDir="column"
        borderTop={`2px solid ${borderColor}`}
        borderRadius={8}
        p={2}
        mb={6}
        flexGrow={1}
        overflow="auto"
        bg={cardBg}
        shadow="sm"
      >
        {isLoading ? (
          <Center
            pos={'absolute'}
            top={0}
            left={0}
            right={0}
            bottom={0}
            zIndex={9999}
            bg="rgba(255, 255, 255, 0.6)"
            pointerEvents={'none'}
          >
            <CircleLoader />
          </Center>
        ) : null}
        <Text fontSize="xl" fontWeight="bold" mb={4} color={titleColor}>
          Book A Parking Space
        </Text>

        {/* <Wrap gap={4}> */}
        <VStack m="0px !important" alignItems="stretch">
          {/* <LicensePlateSelect
              onFileUploadComplete={onFileUploadComplete}
              label="License Plate"
              onChange={(e: any) => setValue('licensePlate', e.value)}
            /> */}
          <HStack>
            <Box w={'200px'}>
              <States
                onChange={(e: any) => {
                  setValue(`state`, e.value);
                }}
                label="Select State"
              />
            </Box>
            <InputComponentControlled
              name="licensePlate"
              size="sm"
              type="camera"
              key={time}
              mt={6}
              // startElementProps={{ width: '300px' }}
              // startElement={}
              label="License Plate"
              placeholder="Enter the license plate number "
              onFileUploadComplete={onFileUploadComplete}
              helperText="You can enter your license plate number manually or upload an image of your license plate."
              required
            />
          </HStack>

          <InputComponentControlled
            name="parkingTime"
            size="sm"
            endElement={<Text>{watch('unit')} (s) </Text>}
            label={`How much time will you stay in the parking? (E.g 1 ${data?.parkingDetails.unit}, etc.)`}
            type="number"
            placeholder="Enter the number of hours"
            helperText={`Please enter the number of hours you will be parking. This parking space is charged by the ${data?.parkingDetails.unit}.`}
            required
          />
          {watch('parkingTime') ? (
            <InputComponentControlled
              name="payableCharges"
              size="sm"
              label="Payable charges"
              type="text"
              key={JSON.stringify(watch('payableCharges'))}
              disabled={true}
              helperText="This is the total amount you will be charged for parking. This is calculated by multiplying the number of hours you will be parking by the price of the parking space."
              required
            />
          ) : null}

          {watch('parkingStartTime') ? (
            <InputComponentControlled
              name="parkingStartTime"
              size="sm"
              key={JSON.stringify(watch('parkingStartTime'))}
              label="Parking start time"
              type="text"
              disabled={true}
              helperText="This is the time when you will start parking. This is automatically set to the current time."
              required
            />
          ) : null}
          {watch('parkingEndTime') ? (
            <InputComponentControlled
              name="parkingEndTime"
              size="sm"
              key={JSON.stringify(watch('parkingEndTime'))}
              label="Parking end time "
              type="text"
              helperText="This is the time when you will end parking. This is automatically set to the current time + the number of hours you will be parking."
              disabled={true}
              required
            />
          ) : null}
        </VStack>
        {/* <Wrap flexDir={'column'} w={{ md: '39%', base: '100%' }}>
            <UploadPage single onFileUploadComplete={onFileUploadComplete} />
          </Wrap> */}
        {/* </Wrap> */}
      </Flex>
    </Box>
  );
});
