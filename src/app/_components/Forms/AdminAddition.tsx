'use client';

import { Box, Flex, HStack, Text, Wrap } from '@chakra-ui/react';
import React, { useMemo } from 'react';

import InputComponentControlled from '@/components/Inputs/CustomInputFieldControlled';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useFormContext } from 'react-hook-form';

export const AdminAdditionForm = React.memo(function TowAdminAdditionForm() {
  const { setValue, watch } = useFormContext();
  const resetForm = () => {
    setValue('firstName', '');
    setValue('lastName', '');
    setValue('email', '');
    setValue('phoneNumber', '');
  };
  const { firstName, lastName, email } = watch() ?? {};

  // Theme colors
  const containerBg = useColorModeValue('gray.50', 'gray.800');
  const cardBg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('blue.400', 'blue.500');
  const titleColor = useColorModeValue('gray.900', 'gray.100');

  const automaticEmail = useMemo(() => {
    if (email) return '';
    return `If email is not provided, an automatic email will get generated with Inital letter of first name,last name@hitsparkingmanager.com. \n e.g ${firstName?.[0]?.toLowerCase()}${lastName?.toLowerCase()}@hitsparkingmanager.com`;
  }, [firstName, lastName, email]);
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
          <Text fontSize="xl" fontWeight="bold" mb={2} color={titleColor}>
            Admin Details
          </Text>

          <Flex flexDir={'column'} gap={4}>
            <HStack flexDirection={{md:'row', base: 'column'}}>
              <InputComponentControlled
                name="firstName"
                size="sm"
                label="First Name"
                type="text"
                placeholder="Enter the first name"
                required
              />
              <InputComponentControlled
                name="lastName"
                size="sm"
                label="Last Name"
                type="text"
                placeholder="Enter the last name"
                required
              />
            </HStack>
            <InputComponentControlled
              name="email"
              size="sm"
              label="Email"
              type="email"
              helperText={automaticEmail}
              placeholder="Enter the email"
              required
            />

            <InputComponentControlled
              name="phoneNumber"
              size="sm"
              label="Phone Number"
              type="phone"
              placeholder="Enter the phone number"
              required
            />
          </Flex>
        </Box>
      </Flex>
    </Box>
  );
});
