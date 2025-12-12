'use client';

import { Box, Input, Text } from '@chakra-ui/react';
import React, { useEffect, useState } from 'react';
import { detectPhoneCountry, formatPhoneNumberAsYouType } from '@/app/_utils/phone';

import { useColorModeValue } from '../ui/color-mode';

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  label?: string;
  isRequired?: boolean;
  isDisabled?: boolean;
  error?: string;
  helperText?: string;
  country?: 'US' | 'PK' | 'AUTO';
}

export const PhoneInput: React.FC<PhoneInputProps> = ({
  value,
  onChange,
  onBlur,
  placeholder = "Enter phone number",
  label = "Phone Number",
  isRequired = false,
  isDisabled = false,
  error,
  helperText,
  country = 'AUTO',
}) => {
  const [displayValue, setDisplayValue] = useState(value);
  const [detectedCountry, setDetectedCountry] = useState<'US' | 'PK' | 'UNKNOWN'>('UNKNOWN');

  // Theme-aware colors
  const inputBg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.300', 'gray.600');
  const focusBorderColor = useColorModeValue('blue.500', 'blue.400');
  const textColor = useColorModeValue('gray.900', 'gray.100');
  const placeholderColor = useColorModeValue('gray.500', 'gray.400');
  const labelColor = useColorModeValue('gray.700', 'gray.300');
  const errorColor = useColorModeValue('red.500', 'red.400');
  const helperColor = useColorModeValue('gray.600', 'gray.400');
  const disabledBg = useColorModeValue('gray.100', 'gray.600');
  const disabledColor = useColorModeValue('gray.500', 'gray.400');
  const countryColor = useColorModeValue('blue.600', 'blue.400');

  // Update display value when prop value changes
  useEffect(() => {
    setDisplayValue(value);
  }, [value]);

  // Handle input change with auto-formatting
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    
    // Auto-format based on detected country or specified country
    let formattedValue = inputValue;
    if (country === 'AUTO') {
      const detected = detectPhoneCountry(inputValue);
      setDetectedCountry(detected);
      
      if (detected === 'US' || detected === 'PK') {
        formattedValue = formatPhoneNumberAsYouType(inputValue, detected);
      }
    } else if (country === 'US' || country === 'PK') {
      formattedValue = formatPhoneNumberAsYouType(inputValue, country);
      setDetectedCountry(country);
    }
    
    setDisplayValue(formattedValue);
    onChange(formattedValue);
  };

  // Handle blur
  const handleBlur = () => {
    if (onBlur) {
      onBlur();
    }
  };

  // Get country-specific placeholder
  const getPlaceholder = () => {
    if (placeholder !== "Enter phone number") return placeholder;
    
    switch (country) {
      case 'US':
        return 'Enter US phone number (e.g., 415-555-1234)';
      case 'PK':
        return 'Enter Pakistan phone number (e.g., 0300-1234567)';
      default:
        return 'Enter phone number (US or Pakistan)';
    }
  };

  // Get country indicator text
  const getCountryIndicator = () => {
    if (detectedCountry === 'US') {
      return '🇺🇸 US';
    } else if (detectedCountry === 'PK') {
      return '🇵🇰 PK';
    }
    return null;
  };

  return (
    <Box>
      {label && (
        <Text 
          mb={2} 
          fontSize="sm" 
          fontWeight="medium" 
          color={labelColor}
        >
          {label}
          {isRequired && <Text as="span" color="red.500" ml={1}>*</Text>}
        </Text>
      )}
      
      <Box position="relative">
        <Input
          type="tel"
          value={displayValue}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder={getPlaceholder()}
          disabled={isDisabled}
          bg={inputBg}
          color={textColor}
          border={`1px solid ${error ? errorColor : borderColor}`}
          _focus={{
            border: `1px solid ${error ? errorColor : focusBorderColor}`,
            boxShadow: `0 0 0 1px ${error ? errorColor : focusBorderColor}`,
          }}
          _placeholder={{
            color: placeholderColor,
          }}
          _disabled={{
            bg: disabledBg,
            color: disabledColor,
            cursor: 'not-allowed',
          }}
        />
        
        {/* Country indicator */}
        {getCountryIndicator() && (
          <Text
            position="absolute"
            right="8px"
            top="50%"
            transform="translateY(-50%)"
            fontSize="xs"
            color={countryColor}
            fontWeight="medium"
            pointerEvents="none"
          >
            {getCountryIndicator()}
          </Text>
        )}
      </Box>

      {/* Error message */}
      {error && (
        <Text fontSize="sm" color={errorColor} mt={1}>
          {error}
        </Text>
      )}

      {/* Helper text */}
      {helperText && !error && (
        <Text fontSize="sm" color={helperColor} mt={1}>
          {helperText}
        </Text>
      )}

      {/* Country-specific help text */}
      {!error && !helperText && detectedCountry !== 'UNKNOWN' && (
        <Text fontSize="xs" color={helperColor} mt={1}>
          {detectedCountry === 'US' 
            ? 'Format: (XXX) XXX-XXXX' 
            : 'Format: 03XX-XXXXXXX'
          }
        </Text>
      )}
    </Box>
  );
};

export default PhoneInput;
