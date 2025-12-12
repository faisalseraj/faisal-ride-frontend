'use client';

import { Box, Flex, HStack, Stack, Text, Wrap } from '@chakra-ui/react';
import React, { Fragment } from 'react';

import { ApartmentDetailsForm } from './AparmentsFormHandler';
import InputComponentControlled from '@/components/Inputs/CustomInputFieldControlled';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useFormContext } from 'react-hook-form';
import { useSelf } from '@/app/_hooks/useSelf';

export const ApartmentComplexForm = React.memo(function ApartmentComplexForm() {
  const { watch } = useFormContext();
  const isApartmentsAllowed = watch('allowApartments') === 'on';
  const { self } = useSelf();

  // Theme colors
  const containerBg = useColorModeValue('gray.50', 'gray.800');
  const cardBg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('blue.400', 'blue.500');
  const titleColor = useColorModeValue('gray.900', 'gray.100');
  const subtitleColor = useColorModeValue('gray.600', 'gray.400');

  return (
    <Flex mt={4} p={4} bg={containerBg} rounded="lg" my={3}>
      <Flex
        flexDir={'column'}
        borderTop={`2px solid ${borderColor}`}
        borderRadius={8}
        p={2}
        mb={6}
        flexGrow={1}
        alignItems={'space-between'}
        overflow={'auto'}
        bg={cardBg}
        shadow="sm"
      >
        <Box>
          <Text fontSize="xl" fontWeight="bold" mb={2} color={titleColor}>
            Apartment Complex Details
          </Text>
          <Text fontSize="sm" color={subtitleColor} mb={2}>
            Add a new apartment complex
          </Text>

          <Flex flexDir={'column'} gap={4}>
            <InputComponentControlled
              name="apartmentComplexName"
              key="apartmentComplexName"
              size="sm"
              label="Apartment Complex Name"
              type="text"
              placeholder="Enter the apartment complex name"
              required
            />
            {/* <InputComponentControlled
              name="availableParkingSpaces"
              size="sm"
              label="Available Parking spaces"
              type="number"
              placeholder="Enter the number of available parking spaces"
              required
            /> */}
            <InputComponentControlled
              name="totalParkingSpaces"
              size="sm"
              label="Total Parking Spaces"
              type="number"
              placeholder="Enter the total number of parking spaces"
              required
            />
            <HStack flexDirection={{md:'row', base: 'column'}}>
              <InputComponentControlled
                name="location.lat"
                size="sm"
                label="Latitude"
                type="text"
                placeholder="Enter the latitude"
                required
              />
              <InputComponentControlled
                name="location.lng"
                size="sm"
                label="Longitude"
                type="text"
                placeholder="Enter the longitude"
                required
              />
            </HStack>
            {self?.userType === 'admin' && (
              <Fragment>
                <InputComponentControlled
                  type="switch"
                  checked={watch('allowApartments') === 'on'}
                  name="allowApartments"
                  label="Allow Rental Apartments"
                />
                {isApartmentsAllowed && (
                  <Stack>
                    <ApartmentDetailsForm />
                  </Stack>
                )}
              </Fragment>
            )}
          </Flex>
        </Box>
      </Flex>
    </Flex>
  );
});
