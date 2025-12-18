'use client';

import { Box, Grid, Heading, VStack } from '@chakra-ui/react';
import { Button } from '@/components/ui/button';

import CustomInputField from '@/components/Inputs/CustomInputField';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useFormContext } from 'react-hook-form';

interface ProfileUpdateProps {
  isPending?: boolean;
}

export const ProfileUpdate = ({ isPending = false }: ProfileUpdateProps) => {
  const {
    register,
    formState: { errors },
  } = useFormContext();

  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  return (
    <VStack gap={6} align="stretch">
      {/* Personal Information */}
      <Box bg={cardBg} borderRadius="xl" borderWidth="1px" borderColor={borderColor} p={6}>
        <Heading size="sm" mb={4}>
          Personal Information
        </Heading>

        <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap={4}>
          <CustomInputField
            label="First Name"
            placeholder="Enter your first name"
            required
            error={errors.firstName?.message as string}
            {...register('firstName')}
          />
          <CustomInputField
            label="Last Name"
            placeholder="Enter your last name"
            required
            error={errors.lastName?.message as string}
            {...register('lastName')}
          />
        </Grid>
      </Box>

      {/* Contact Information */}
      <Box bg={cardBg} borderRadius="xl" borderWidth="1px" borderColor={borderColor} p={6}>
        <Heading size="sm" mb={4}>
          Contact Information
        </Heading>

        <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap={4}>
          <CustomInputField
            label="Email"
            type="email"
            placeholder="Enter your email"
            required
            error={errors.email?.message as string}
            {...register('email')}
          />
          <CustomInputField
            label="Phone Number"
            placeholder="Enter your phone number"
            error={errors.phoneNumber?.message as string}
            {...register('phoneNumber')}
          />
        </Grid>
      </Box>

      {/* Business Information (Optional) */}
      <Box bg={cardBg} borderRadius="xl" borderWidth="1px" borderColor={borderColor} p={6}>
        <Heading size="sm" mb={4}>
          Business Information (Optional)
        </Heading>

        <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap={4}>
          <CustomInputField
            label="Business Email"
            type="email"
            placeholder="Enter business email"
            {...register('company.businessEmail')}
          />
          <CustomInputField
            label="Business Phone"
            placeholder="Enter business phone"
            {...register('company.businessPhoneNumber')}
          />
        </Grid>
      </Box>

      {/* Driver Information (Optional) */}
      <Box bg={cardBg} borderRadius="xl" borderWidth="1px" borderColor={borderColor} p={6}>
        <Heading size="sm" mb={4}>
          Driver Information (Optional)
        </Heading>

        <CustomInputField
          label="Driver Badge Number"
          placeholder="Enter your driver badge number"
          {...register('driverBadgeNumber')}
        />
      </Box>

      {/* Submit Button */}
      <Button
        type="submit"
        colorPalette="teal"
        size="lg"
        w="100%"
        loading={isPending}
      >
        Update Profile
      </Button>
    </VStack>
  );
};

export default ProfileUpdate;
