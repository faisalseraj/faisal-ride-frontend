'use client';

import * as yup from 'yup';

import { Box, Input, Select, Stack, Text, VStack } from '@chakra-ui/react';
import { Button } from '@/components/ui/button';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { FormProvider, useForm } from 'react-hook-form';
import { useEffect, useState } from 'react';

import ButtonComponent from '@/components/Buttons/Button';
import { ITier } from '@/app/_services/tiers.service';
import InputComponent from '@/components/Inputs/CustomInputField';
import InputComponentControlled from '@/components/Inputs/CustomInputFieldControlled';
import { SimpleSelect } from '@/components/Inputs/SelectInput';
import { useColorModeValue } from '@/components/ui/color-mode';
import { yupResolver } from '@hookform/resolvers/yup';
import { getCurrency } from '@/app/_utils/currency';

const schema = yup.object({
  name: yup.string().required('Tier name is required'),
  description: yup.string().optional(),
  price: yup.number().required('Price is required').min(0, 'Price cannot be negative'),
  billingInterval: yup
    .string()
    .required('Billing interval is required')
    .oneOf(['day', 'week', 'month', 'year'], 'Invalid billing interval'),
  freeRides: yup.number().required('Free rides is required').min(0, 'Cannot be negative'),
  additionalRideCost: yup.number().required('Additional ride cost is required').min(0, 'Cost cannot be negative'),
  features: yup.array().of(yup.string()).optional(),
  isActive: yup.boolean().default(true),
});

interface AddUpdateTierProps {
  isOpen: boolean;
  onClose: () => void;
  tier?: ITier | null;
  isEditing: boolean;
  onSubmit: (data: any) => void;
  isLoading: boolean;
}

export const AddUpdateTier = ({ isOpen, onClose, tier, isEditing, onSubmit, isLoading }: AddUpdateTierProps) => {
  const [featureInput, setFeatureInput] = useState('');

  // Theme-aware colors
  const textColor = useColorModeValue('gray.600', 'gray.300');
  const featureBg = useColorModeValue('gray.50', 'gray.700');
  const form = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      name: tier?.name || '',
      description: tier?.description || '',
      price: tier?.price || 0,
      billingInterval: tier?.billingInterval || 'month',
      freeRides: tier?.freeRides || 0,
      additionalRideCost: tier?.additionalRideCost || 0,
      features: tier?.features || [],
      isActive: tier?.isActive ?? true,
    },
  });

  const { setValue, watch } = form;
  const features = watch('features') || [];

  useEffect(() => {
    if (isEditing && tier) {
      form.reset({
        name: tier.name,
        description: tier.description || '',
        price: tier.price || 0,
        billingInterval: tier.billingInterval || 'month',
        freeRides: tier.freeRides,
        additionalRideCost: tier.additionalRideCost,
        features: tier.features || [],
        isActive: tier.isActive,
      });
    } else if (!isEditing) {
      form.reset({
        name: '',
        description: '',
        price: 0,
        billingInterval: 'month',
        freeRides: 0,
        additionalRideCost: 0,
        features: [],
        isActive: true,
      });
    }
    setFeatureInput('');
  }, [isEditing, tier, isOpen, form]);

  const handleAddFeature = () => {
    if (featureInput.trim() && !features.includes(featureInput.trim())) {
      setValue('features', [...features, featureInput.trim()]);
      setFeatureInput('');
    }
  };

  const handleRemoveFeature = (index: number) => {
    setValue(
      'features',
      features.filter((_, i) => i !== index)
    );
  };

  const handleSubmit = (data: any) => {
    onSubmit(data);
  };

  const handleClose = () => {
    form.reset();
    setFeatureInput('');
    onClose();
  };

  return (
    <DialogComponent isOpen={isOpen} onOpenChange={handleClose} title={isEditing ? 'Edit Tier' : 'Add New Tier'}>
      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)}>
          <VStack gap={4} align="stretch">
            <InputComponentControlled name="name" label="Tier Name" type="text" placeholder="Enter tier name" required />

            <InputComponentControlled
              name="description"
              label="Description"
              type="textarea"
              placeholder="Enter tier description"
            />

            <Stack direction={{ base: 'column', md: 'row' }} gap={4}>

                <InputComponentControlled name="price" label={`Price (${getCurrency()})`} type="number" placeholder="0.00" required />

            </Stack>
            <Stack w='100%'>
                <Text fontSize="sm" fontWeight="medium" mb={2} color={textColor}>
                  Billing Interval *
                </Text>
                <SimpleSelect
                  options={[
                    { value: 'day', label: 'Daily' },
                    { value: 'week', label: 'Weekly' },
                    { value: 'month', label: 'Monthly' },
                    { value: 'year', label: 'Yearly' },
                  ]}
                  onChange={(value: any) => setValue('billingInterval', value.value)}
                />
            </Stack>

            <Stack direction={{ base: 'column', md: 'row' }} gap={4}>
              <Box w={'49%'}>
                <InputComponentControlled name="freeRides" label="Free Rides" type="number" placeholder="0" />
              </Box>
              <Box w={'49%'}>
                <InputComponentControlled
                  name="additionalRideCost"
                  label={`Additional Ride Cost (${getCurrency()})`}
                  type="number"
                  placeholder="0.00"
                  required
                />
              </Box>
            </Stack>

            <Box>
              <Text fontSize="sm" fontWeight="medium" mb={2} color={textColor}>
                Features
              </Text>
              <Stack direction="row" gap={2} mb={2} alignItems="center">
                <InputComponent
                  name="feature"
                  value={featureInput}
                  onChange={(e) => setFeatureInput(e.target.value)}
                  placeholder="Enter a feature"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddFeature();
                    }
                  }}
                />
                <Button onClick={handleAddFeature} size="sm" colorPalette="blue">
                  Add
                </Button>
              </Stack>
              <VStack align="stretch" gap={1}>
                {features.map((feature, index) => (
                  <Box
                    key={index}
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    p={2}
                    bg={featureBg}
                    borderRadius="md"
                  >
                    <Text color={textColor} fontSize="sm">
                      • {feature}
                    </Text>
                    <Button size="xs" colorPalette="red" variant="ghost" onClick={() => handleRemoveFeature(index)}>
                      Remove
                    </Button>
                  </Box>
                ))}
              </VStack>
            </Box>

            <InputComponentControlled name="isActive" label="Active" type="switch" />
          </VStack>

          <MainFooter>
            <Button variant="ghost" mr={3} onClick={handleClose}>
              Cancel
            </Button>
            <ButtonComponent
              className="gradient-btn"
              bg="blue.500 !important"
              type="submit"
              isLoading={isLoading}
              loadingText={isEditing ? 'Updating...' : 'Creating...'}
            >
              {isEditing ? 'Update Tier' : 'Create Tier'}
            </ButtonComponent>
          </MainFooter>
        </form>
      </FormProvider>
    </DialogComponent>
  );
};
