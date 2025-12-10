'use client';

import { Box, HStack, Text } from '@chakra-ui/react';

import ButtonComponent from '@/components/Buttons/Button';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useFormContext } from 'react-hook-form';
import { useState } from 'react';

interface FormSectionProps {
  title: string;
  icon: React.ComponentType<any>;
  children: React.ReactNode;
  hasSubmitButton?: boolean;
  onSubmit?: (data: any) => void | Promise<void>;
}

export const FormSection = ({ title, icon: Icon, children, hasSubmitButton = false, onSubmit }: FormSectionProps) => {
  const sectionBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const titleColor = useColorModeValue('gray.900', 'gray.100');
  const iconColor = useColorModeValue('green', 'white');
  const { getValues } = useFormContext();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleButtonClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (onSubmit) {
      setIsSubmitting(true);
      await onSubmit(getValues());
    }
    // Use handleSubmit to trigger validation and then call onSubmit with validated data
  };

  return (
    <Box p={{ md: 6, base: 4 }} bg={sectionBg} rounded="lg" borderWidth="1px" borderColor={borderColor} shadow="sm">
      <HStack mb={6} justifyContent="space-between">
        <HStack>
          <Icon color={iconColor} size={24} />
          <Text fontSize="xl" fontWeight="semibold" color={titleColor}>
            {title}
          </Text>
        </HStack>
        {hasSubmitButton && (
          <ButtonComponent type="button" onClick={handleButtonClick} isLoading={isSubmitting}>
            Submit
          </ButtonComponent>
        )}
      </HStack>
      {children}
    </Box>
  );
};
