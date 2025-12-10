'use client';

import { FormSection } from './shared/FormSection';
import { Grid } from '@chakra-ui/react';
import InputComponentControlled from '@/components/Inputs/CustomInputFieldControlled';
import React from 'react';
import { User } from 'lucide-react';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useFormContext } from 'react-hook-form';
import { useSelf } from '@/app/_hooks/useSelf';

export const RequesterStep = () => {
  const { self } = useSelf();
  const helperTextColor = useColorModeValue('gray.600', 'gray.400');
  const titleColor = useColorModeValue('gray.800', 'gray.100');

  return (
    <FormSection title="Requester Information" icon={User}>
      <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)' }} gap={6}>
        <InputComponentControlled
          placeholder="Enter the name of the requester"
          name="requesterName"
          label="Requester Name"
          readOnly={self?.userType === 'parking-spaces-provider-owner' || self?.userType === 'tow-company-employee'}
          helperText={
            self?.userType === 'parking-spaces-provider-owner'
              ? 'Your name is auto fetched from our system. You can click on the next to move to next step'
              : 'This is the name of the requester who wanted to tow the vehicle'
          }
          required
        />
        <InputComponentControlled
          placeholder="Enter the email of the requester"
          name="requesterEmail"
          readOnly={self?.userType === 'parking-spaces-provider-owner' || self?.userType === 'tow-company-employee'}
          label="Requester Email"
          helperText={
            self?.userType === 'parking-spaces-provider-owner'
              ? 'Your email is auto fetched from our system. You can click on the next to move to next step'
              : 'This is the name of the requester who wanted to tow the vehicle'
          }
          required
        />
        <InputComponentControlled
          placeholder="Enter the phone number of the requester"
          readOnly={self?.userType === 'parking-spaces-provider-owner' || self?.userType === 'tow-company-employee'}
          name="requesterPhoneNumber"
          label="Requester Phone"
          helperText={
            self?.userType === 'parking-spaces-provider-owner'
              ? 'Your phone is auto fetched from our system. You can click on the next to move to next step'
              : 'This is the name of the requester who wanted to tow the vehicle'
          }
          required
        />
      </Grid>
    </FormSection>
  );
};
