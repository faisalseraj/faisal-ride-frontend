'use client';

import { Box, Flex, HStack, Stack, Text, Wrap } from '@chakra-ui/react';
import React, { useState } from 'react';

import ButtonComponent from '@/components/Buttons/Button';
import ChangeEmailOtpDialog from '../Auth/ChangeEmail';
import InputComponentControlled from '@/components/Inputs/CustomInputFieldControlled';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useFormContext } from 'react-hook-form';
import { useSelf } from '@/app/_hooks/useSelf';

export const ProfileUpdate = React.memo(function TowProfileUpdate({ isPending }: { isPending: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  const { self } = useSelf();
  const {formState} = useFormContext()

  // Theme-aware colors
  const cardBg = useColorModeValue('gray.50', 'gray.700');
  const borderColor = useColorModeValue('blue.400', 'blue.300');
  const titleColor = useColorModeValue('gray.900', 'gray.100');
  const subtitleColor = useColorModeValue('gray.600', 'gray.400');
  const buttonBg = useColorModeValue('blue.500', 'blue.400');
  const updateButtonBg = useColorModeValue('gray.500', 'gray.400');

  return (
    <Flex mt={4} p={4} bg={cardBg} borderRadius="lg" my={3}>
      {isOpen && <ChangeEmailOtpDialog onHide={() => setIsOpen(false)} />}
      <Flex
        flexDir={'column'}
        borderTop={`2px solid ${borderColor}`}
        borderRadius={8}
        p={2}
        mb={6}
        flexGrow={1}
        alignItems={'space-between'}
        overflow={'auto'}
      >
        <Box>
          <Text fontSize="xl" fontWeight="bold" mb={2} color={titleColor}>
            Profile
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

            <HStack alignItems={'flex-end'}>
              <InputComponentControlled
                name="email"
                size="sm"
                disabled
                label="Email"
                type="email"
                placeholder="Enter the email"
                required
              />
              <ButtonComponent variant="secondary" onClick={() => setIsOpen(true)} bg={buttonBg}>
                Change Email
              </ButtonComponent>
            </HStack>
            <InputComponentControlled
              name="phoneNumber"
              size="sm"
              label="Phone Number"
              type="phone"
              placeholder="Enter the phone number"
              required
            />
            {self?.userType?.includes('owner') ? (
              <Stack>
                <Text fontSize="xl" fontWeight="bold" color={titleColor}>
                  Company Details
                </Text>
                <InputComponentControlled
                  name="company.businessEmail"
                  size="sm"
                  type="email"
                  label="Company Business Email Address"
                  placeholder="Enter your official business email address"
                  helperText="This is the optional email but it is crucial for communication specially for public communication"
                  required
                />
                <InputComponentControlled
                  name="company.businessPhoneNumber"
                  size="sm"
                  type="tel"
                  label="Company Business Phone Number"
                  placeholder="Enter your official business phone number"
                  helperText="This is the optional phone number but it is crucial for communication specially for public communication"
                  required
                />
              </Stack>
            ) : null}
            {self?.isTowOperator ? (
              <InputComponentControlled
                name="driverBadgeNumber"
                size="sm"
                label="Your badge number"
                placeholder="Enter your badge number"
                required
              />
            ) : null}
            <Wrap justifyContent={'flex-end'}>
              <ButtonComponent disabled={!formState.isDirty} type="submit" bg={updateButtonBg} isLoading={isPending}>
                Update Profile
              </ButtonComponent>
            </Wrap>
          </Flex>
        </Box>
      </Flex>
    </Flex>
  );
});
