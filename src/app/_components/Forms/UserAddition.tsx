'use client';

import { Box, Flex, HStack, Text } from '@chakra-ui/react';
import { Radio, RadioGroup } from '@/components/ui/radio';
import React, { useMemo, useState } from 'react';
import { useColorMode, useColorModeValue } from '@/components/ui/color-mode';

import { IUserType } from '@/app/_types';
import InputComponentControlled from '@/components/Inputs/CustomInputFieldControlled';
import { PasskeyInput } from '../PasskeyInput';
import RoleSelect from '../Shared/RoleSelect';
import SelectTowCompany from '../Shared/TowCompanySelect';
import { convertUserType } from '../constants/TableFields';
import { useFormContext } from 'react-hook-form';
import { usePathname } from 'next/navigation';
import { useSelf } from '@/app/_hooks/useSelf';

type Props = {
  userType: IUserType;
  user?: any;
  additionalHeader?: React.ReactNode;
  matchedContent?: React.ReactNode;
  contactMethod?: 'email' | 'phone';
  showUserTypeSelector?: boolean;
  onValidationChange?: (isValid: boolean) => void;
  passKeyProps?: {
    onValidationChange?: (isValid: boolean) => void;
    pspId?: string;
    towCompanyId?: string;
  };
  noRoleSelect?: boolean;
};

export const UserAdditionForm = React.memo(function UserAdditionForm({
  userType,
  user,
  additionalHeader,
  matchedContent,
  contactMethod = 'email',
  showUserTypeSelector = false,
  passKeyProps,
  noRoleSelect = false,
}: Props) {
  const { self } = useSelf();
  const pathname = usePathname();
  const { setValue, watch } = useFormContext();
  const { onValidationChange, pspId, towCompanyId } = passKeyProps || {};
  // State for passkey validation

  // --- Precompute condition flags ---
  const isOwner = ['parking-spaces-provider-owner', 'tow-company-owner', 'apartment-complex-owner'].includes(
    watch('userType')
  );
  const isParkingSpaceProvider = watch('userType') === 'parking-spaces-provider-owner' && self?.userType === 'admin';
  const canShowCompanyName = isParkingSpaceProvider || (isOwner && (!user?._id || self?.userType === 'admin'));

  const hideRoleSelect = noRoleSelect ||
    ['admin', 'parking-spaces-provider-owner', 'parking-spaces-provider-employee'].includes(userType) ||
    user?.id ||
    user?._id ||
    userType === 'renter';

  const hideEmail = userType === self?.userType && pathname !== '/profile';

  // --- Default RoleSelect value ---
  const defaultRoleValue = useMemo(
    () => (watch('userType') ? { label: convertUserType(watch('userType')), value: watch('userType') } : undefined),
    [watch('userType')]
  );

  // Theme-aware colors
  const bgColor = useColorModeValue('gray.50', 'gray.800');
  const cardBg = useColorModeValue('white', 'gray.700');
  const textColor = useColorModeValue('gray.900', 'white');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const accentColor = useColorModeValue('blue.400', 'blue.300');

  return (
    <Box mt={4} p={{ base: 3, md: 4 }} bg={bgColor} rounded="lg" my={3} border="1px solid" borderColor={borderColor}>
      {additionalHeader}

      <Flex
        mt={4}
        w="100%"
        flexDir="column"
        borderTop="2px solid"
        borderTopColor={accentColor}
        borderRadius={8}
        p={{ base: 3, md: 4 }}
        mb={6}
        flexGrow={1}
        overflow="auto"
        bg={cardBg}
        shadow="sm"
      >
        <Text fontSize={{ base: 'lg', md: 'xl' }} fontWeight="bold" mb={4} color={textColor}>
          User Details
        </Text>

        <Flex flexDir="column" gap={{ base: 3, md: 4 }}>
          {/* User Type Selector for PSP Owner vs Tow Requester */}
          {showUserTypeSelector && (
            <Box w="full">
              <Text fontSize="sm" fontWeight="medium" mb={2} color={textColor}>
                User Type:
              </Text>
              <RadioGroup
                colorPalette="blue"
                value={watch('userType') || 'parking-spaces-provider-owner'}
                onChange={(e: any) => {
                  const selectedType = e.target.value as 'parking-spaces-provider-owner' | 'tow-requester';
                  setValue('userType', selectedType);
                  // Clear company name if switching to tow-requester
                  if (selectedType === 'tow-requester') {
                    setValue('companyName', '');
                  }
                }}
              >
                <HStack gap={4}>
                  <Radio value="parking-spaces-provider-owner">Parking Space Provider Owner</Radio>
                  <Radio value="tow-requester">Tow Requester</Radio>
                </HStack>
              </RadioGroup>
            </Box>
          )}
          {!hideRoleSelect && !showUserTypeSelector && (
            <Box w="full">
              <RoleSelect
                label="User Type"
                {...(defaultRoleValue ? { defaultValue: defaultRoleValue } : {})}
                userType={userType}
                onChange={(e: any) => setValue('userType', e.value)}
              />
            </Box>
          )}
          {watch('userType') === 'parking-spaces-provider-owner' && self?.userType === 'admin' && !user?.towCompanyId && (
            <Box w="full">
              <SelectTowCompany
                label="Select a tow company"
                onChange={(e: any) => setValue('towCompanyId', e.value, { shouldDirty: true, shouldTouch: true })}
              />
            </Box>
          )}
          {/* Show company name only for PSP owner, not for tow-requester */}
          {canShowCompanyName && watch('userType') !== 'tow-requester' && (
            <Box w="full">
              <InputComponentControlled
                name="companyName"
                size="sm"
                label="Company Name"
                type="text"
                placeholder="Enter the company name"
                required
              />
            </Box>
          )}

          {!hideEmail && (
            <Box w="full">
              <InputComponentControlled
                name="email"
                size="sm"
                label="Email"
                type="email"
                placeholder="Enter the email"
                required
              />
            </Box>
          )}

          {!hideEmail && (
            <Box w="full">
              <InputComponentControlled
                name="phoneNumber"
                size="sm"
                label="Phone Number"
                type="tel"
                placeholder="Enter the phone number (e.g., +1234567890)"
                required
              />
            </Box>
          )}

          {matchedContent}

          <Flex flexDirection={{ base: 'column', md: 'row' }} gap={{ base: 3, md: 4 }} w="full">
            <Box flex={1}>
              <InputComponentControlled
                name="firstName"
                size="sm"
                label="First Name"
                type="text"
                placeholder="Enter the first name"
                required
              />
            </Box>
            <Box flex={1}>
              <InputComponentControlled
                name="lastName"
                size="sm"
                label="Last Name"
                type="text"
                placeholder="Enter the last name"
                required
              />
            </Box>
          </Flex>


          {watch('userType') === 'tow-company-employee' && (
            <Box w="full">
              <InputComponentControlled
                name="isTowOperator"
                size="sm"
                label="Is this a tow operator?"
                type="switch"
                required
              />
            </Box>
          )}
          {watch('isTowOperator') === 'on' && (
            <Box w="full">
              <InputComponentControlled
                name="driverBadgeNumber"
                size="sm"
                label="Driver Badge Number"
                type="text"
                required
              />
            </Box>
          )}

          {watch('userType') === 'parking-spaces-provider-owner' && self?.userType === 'admin' && (
            <>
              <Box w="full">
                <InputComponentControlled
                  name="isPaidParkingSpaceProvider"
                  size="sm"
                  label="Is this a Paid Parking Space Provider?"
                  type="switch"
                  required
                />
              </Box>
              {watch('isPaidParkingSpaceProvider') === 'on' && (
                <Flex flexDirection={{ base: 'column', md: 'row' }} gap={{ base: 3, md: 4 }} w="full">
                  <Box flex={1}>
                    <InputComponentControlled
                      name="parkingDetails.charges"
                      size="sm"
                      label="Hourly charges for parking spaces"
                      type="number"
                      required
                    />
                  </Box>
                  <Box flex={1}>
                    <InputComponentControlled
                      name="parkingDetails.unit"
                      size="sm"
                      label="What best suits your parking charges unit? i.e hours, days, months, etc."
                      type="string"
                      // valid={["hours", "days", "months", "years"]}
                      required
                    />
                  </Box>
                </Flex>
              )}
            </>
          )}

          {/* Passkey field for PSP owners - only visible to admin and tow managers */}
          {/* Tow-requester users don't need passkey */}
          {watch('userType') === 'parking-spaces-provider-owner' &&
            (self?.userType === 'admin' ||
              self?.userType === 'tow-company-manager' ||
              self?.userType === 'tow-company-owner') && (
              <Box w="full">
                <InputComponentControlled
                  value={watch('passkey') || ''}
                  onChange={(value) => setValue('passkey', value)}
                  onBlur={() => {}}
                  name="passkey"
                  label="4-Digit Passkey (Optional)"
                  placeholder="Enter 4-digit passkey"
                  helperText="This passkey will be required by tow managers to send one-time links"
                />
              </Box>
            )}

          {passKeyProps?.onValidationChange && passKeyProps?.pspId && passKeyProps?.towCompanyId && (
            <Box w="full">
              <PasskeyInput
                value={watch('passkey') || ''}
                pspId={pspId!}
                towCompanyId={towCompanyId!}
                onChange={(value) => setValue('passkey', value)}
                onValidationChange={onValidationChange}
              />
            </Box>
          )}
        </Flex>
      </Flex>
    </Box>
  );
});
