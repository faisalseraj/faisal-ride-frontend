'use client';

import '../../../components/Inputs/date.scss'

import { Box, Flex, HStack, Text } from '@chakra-ui/react';

import InputComponentControlled from '@/components/Inputs/CustomInputFieldControlled';
import React from 'react';
import { useColorModeValue } from '@/components/ui/color-mode';

export const OccupantForm = React.memo(function Occupant({ additionalView }: { additionalView?: any }) {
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
          <Text fontSize="xl" fontWeight="bold" mb={2} color={titleColor}>
            Occupant Details
          </Text>
          {/* <Text fontSize="sm" color="gray.600" mb={2}>
            Add a single user
          </Text> */}

          <Flex flexDir={'column'} gap={4}>
            <HStack flexDirection={{ md: 'row', base: 'column' }}>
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
              name="dob"
              size="sm"
              label="Date of Birth"
              type="date"
              
              placeholder="Enter the date of birth of the occupant"
              required
            />
            <InputComponentControlled
              name="relation"
              size="sm"
              label="Relation to you (Eg. Spouse, Child, Parent, Friend)"
              type="text"
              placeholder="Enter the relation to you (Optional)"
            />
            {additionalView && additionalView()}
          </Flex>
        </Box>
      </Flex>
    </Box>
  );
});
