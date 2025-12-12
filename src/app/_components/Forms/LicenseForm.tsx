'use client';

import { Box, Flex, HStack, Text } from '@chakra-ui/react';

import InputComponentControlled from '@/components/Inputs/CustomInputFieldControlled';
import React from 'react';
import { States } from '../Shared/States';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useFormContext } from 'react-hook-form';

export const LicenseForm = React.memo(function LicenseForm({ additionalView }: { additionalView?: any }) {
  const { setValue, watch } = useFormContext();

  // Theme colors
  const containerBg = useColorModeValue('gray.50', 'gray.800');
  const cardBg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('blue.400', 'blue.500');
  const titleColor = useColorModeValue('gray.900', 'gray.100');

  return (
    <Box flexDir={'column'} mt={4} p={4} bg={containerBg} rounded="lg" my={3}>
      <Flex
        mt={4}
        w="100%"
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
          {additionalView ? additionalView() : null}

          <Text fontSize="xl" fontWeight="bold" mb={4} color={titleColor}>
            License Details
          </Text>
          {/* <Text fontSize="sm" color="gray.600" mb={2}>
            Add a single user
          </Text> */}
          <Flex flexDir={'column'} gap={4}>
            {' '}
            <States
              label="Select your state"
              defaultValue={watch('stateShort')}
              onChange={(value: any) => {
                setValue('stateShort', value);
              }}
            />
            <InputComponentControlled
              name="plate"
              size="sm"
              label="Enter your updated license"
              type="text"
              placeholder="Enter the License"
              required
            />
          </Flex>
        </Box>
      </Flex>
    </Box>
  );
});
