'use client';

import { Box, HStack, IconButton, Input, InputGroup, Text, VStack } from '@chakra-ui/react';
import { CheckCircle, Eye, EyeOff, XCircle } from 'lucide-react';
import { checkPasskeyRequirement, validatePasskey } from '@/app/_services/passkey.service';
import { useEffect, useState } from 'react';

import { BeatLoader } from 'react-spinners';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useQuery } from '@tanstack/react-query';
import { useSelf } from '@/app/_hooks/useSelf';

interface PasskeyInputProps {
  pspId: string;
  towCompanyId: string;
  value: string;
  onChange: (value: string) => void;
  onValidationChange?: (isValid: boolean) => void;
  required?: boolean;
  disabled?: boolean;
}

export const PasskeyInput = ({
  pspId,
  towCompanyId,
  value,
  onChange,
  onValidationChange,
  required = false,
  disabled = false,
}: PasskeyInputProps) => {
  const [showPasskey, setShowPasskey] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [validationResult, setValidationResult] = useState<boolean | null>(null);
  const { self } = useSelf();

  const inputBg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.300', 'gray.600');
  const focusBorderColor = useColorModeValue('blue.500', 'blue.400');
  const textColor = useColorModeValue('gray.900', 'gray.100');
  const placeholderColor = useColorModeValue('gray.500', 'gray.400');
  const iconColor = useColorModeValue('gray.500', 'gray.400');
  // Check if passkey is required for this PSP-TowCompany pair
  const { data: passkeyRequirement, isLoading: checkingRequirement } = useQuery({
    queryKey: ['passkey-requirement', pspId, towCompanyId],
    queryFn: () => checkPasskeyRequirement(pspId, towCompanyId),
    enabled: !!pspId && !!towCompanyId,
  });

  // Validate passkey when value changes
  useEffect(() => {
    const validatePasskeyValue = async () => {
      if (!value || value.length !== 4 || !pspId || !towCompanyId) {
        setValidationResult(null);
        onValidationChange?.(false);
        return;
      }

      setIsValidating(true);
      try {
        const result = await validatePasskey({
          pspId,
          towCompanyId,
          passkey: value,
        });
        setValidationResult(result.isValid);
        onValidationChange?.(result.isValid);
      } catch (error) {
        setValidationResult(false);
        onValidationChange?.(false);
      } finally {
        setIsValidating(false);
      }
    };

    const timeoutId = setTimeout(validatePasskeyValue, 500); // Debounce validation
    return () => clearTimeout(timeoutId);
  }, [value, pspId, towCompanyId, onValidationChange]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value.replace(/\D/g, ''); // Only allow digits
    if (inputValue.length <= 4) {
      onChange(inputValue);
    }
  };

  // Don't show the component if passkey is not required
  if (checkingRequirement || !passkeyRequirement?.requiresPasskey) {
    return null;
  }

  return (
    <VStack gap={2} align="stretch">
      <Text fontSize="sm" fontWeight="medium" color={textColor}>
        Passkey {required && <span style={{ color: 'red' }}>*</span>}
      </Text>
      <HStack gap={2}>
        <InputGroup startElement={isValidating ? <BeatLoader color={iconColor} size={16} /> : undefined}>
          <Input
            type={showPasskey ? 'text' : 'password'}
            value={value}
            onChange={handleInputChange}
            placeholder="Enter 4-digit passkey"
            maxLength={4}
            disabled={disabled}
            bg={inputBg}
            color={textColor}
            borderColor={borderColor}
            _focus={{
              borderColor: focusBorderColor,
              boxShadow: `0 0 0 1px ${focusBorderColor}`,
            }}
            _placeholder={{
              color: placeholderColor,
            }}
            fontFamily="mono"
            fontSize="lg"
            textAlign="center"
            fontWeight="bold"
            letterSpacing="0.2em"
          />
        </InputGroup>
        <IconButton
          aria-label={showPasskey ? 'Hide passkey' : 'Show passkey'}
          onClick={() => setShowPasskey(!showPasskey)}
          variant="outline"
          size="sm"
          disabled={disabled}
        >
          {showPasskey ? <EyeOff size={16} /> : <Eye size={16} />}
        </IconButton>
        {value.length === 4 && (
          <Box>
            {isValidating ? (
              <Box w={5} h={5} borderRadius="full" border="2px solid" borderColor="gray.300" />
            ) : validationResult === true ? (
              <CheckCircle size={20} color="green" />
            ) : validationResult === false ? (
              <XCircle size={20} color="red" />
            ) : null}
          </Box>
        )}
      </HStack>
      {value.length === 4 && validationResult === false && (
        <Text fontSize="sm" color="red.500">
          Invalid passkey. Please check with your tow company.
        </Text>
      )}
      {value.length === 4 && validationResult === true && (
        <Text fontSize="sm" color="green.500">
          Passkey is valid.
        </Text>
      )}
    </VStack>
  );
};
