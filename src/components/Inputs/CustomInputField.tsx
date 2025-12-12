'use client';

import 'react-datepicker/dist/react-datepicker.css';

import { Input, InputGroup, InputProps, Stack, Textarea } from '@chakra-ui/react';
import { PasswordInput, PasswordStrengthMeter } from '../ui/password-input';
import { forwardRef, useCallback, useEffect, useMemo, useState } from 'react';

import { Checkbox } from '../ui/checkbox';
import { Field as CustomField } from '@/components/ui/field';
import DatePicker from 'react-datepicker';
import { Switch } from '../ui/switch';
import { useColorModeValue } from '@/components/ui/color-mode';

interface CustomInputProps extends Omit<InputProps, 'onChange' | 'value'> {
  label?: string | any;
  onChange?: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  required?: boolean;
  helperText?: string;
  startElement?: React.ReactNode;
  endElement?: React.ReactNode;
  labelColor?: string;
  rows?: number;
  value?: string | number | readonly string[] | boolean;
  checked?: boolean;
  error?: string;
  isDisabled?: boolean;
  isLoading?: boolean;
}

// Theme-aware color hook
const useInputTheme = () => {
  return useMemo(
    () => ({
      inputBg: useColorModeValue('white', 'gray.700'),
      borderColor: useColorModeValue('gray.300', 'gray.600'),
      focusBorderColor: useColorModeValue('blue.500', 'blue.400'),
      textColor: useColorModeValue('gray.900', 'gray.100'),
      placeholderColor: useColorModeValue('gray.500', 'gray.400'),
      labelColor: useColorModeValue('gray.700', 'gray.300'),
    }),
    []
  );
};

// Common input styles
const getInputStyles = (theme: ReturnType<typeof useInputTheme>) => ({
  bg: theme.inputBg,
  color: theme.textColor,
  p: 3,
  border: `2px solid ${theme.borderColor}`,
  borderRadius: '8px',
  _focus: {
    border: `2px solid ${theme.focusBorderColor}`,
    boxShadow: `0 0 0 3px ${theme.focusBorderColor}20`,
    bg: theme.inputBg,
  },
  _hover: {
    border: `2px solid ${theme.focusBorderColor}60`,
  },
  _placeholder: {
    color: theme.placeholderColor,
  },
  _disabled: {
    bg: theme.inputBg,
    opacity: 0.6,
    cursor: 'not-allowed',
  },
});

const InputComponent = forwardRef<HTMLInputElement | HTMLTextAreaElement, CustomInputProps>(
  (
    {
      label,
      value: valueProp,
      onChange,
      required,
      checked,
      helperText,
      placeholder,
      mt = 4,
      type = 'text',
      startElement,
      endElement,
      labelColor,
      error,
      isDisabled = false,
      isLoading = false,
      ...rest
    },
    ref
  ) => {
    const theme = {
      inputBg: useColorModeValue('white', 'gray.700'),
      borderColor: useColorModeValue('gray.300', 'gray.600'),
      focusBorderColor: useColorModeValue('blue.500', 'blue.400'),
      textColor: useColorModeValue('gray.900', 'gray.100'),
      placeholderColor: useColorModeValue('gray.500', 'gray.400'),
      labelColor: useColorModeValue('gray.700', 'gray.300'),
    };
    const [value, setValue] = useState(valueProp);

    // Sync internal state with external value prop
    useEffect(() => {
      if (valueProp !== value) {
        setValue(valueProp);
      }
    }, [valueProp, value]);

    // Memoized change handler
    const handleChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setValue(e.target.value);
        onChange?.(e);
      },
      [onChange]
    );

    // Memoized date change handler
    const handleDateChange = useCallback(
      (date: Date | null) => {
        const dateValue = date ? date.toISOString().split('T')[0] : '';
        setValue(dateValue);
        // Create a synthetic event for consistency
        const syntheticEvent = {
          target: { value: dateValue },
        } as React.ChangeEvent<HTMLInputElement>;
        onChange?.(syntheticEvent);
      },
      [onChange]
    );

    // Memoized checkbox/switch change handler
    const handleBooleanChange = useCallback(
      (checked: boolean) => {
        setValue(checked as any);
        const syntheticEvent = {
          target: { checked },
        } as React.ChangeEvent<HTMLInputElement>;
        onChange?.(syntheticEvent);
      },
      [onChange]
    );

    // Memoized common input props
    const commonInputProps = useMemo(
      () => ({
        ...getInputStyles(theme),
        placeholder,
        required,
        disabled: isDisabled || isLoading,
        ...rest,
      }),
      [theme, placeholder, required, isDisabled, isLoading, rest]
    );
    // Memoized input group props
    const inputGroupProps = useMemo(
      () => ({
        ...(startElement && { startElement }),
        ...(endElement && { endElement }),
      }),
      [startElement, endElement]
    );

    // Render different input types
    const renderInput = () => {
      switch (type) {
        case 'date':
          return (
            <div className="date-picker-wrapper">
              <DatePicker
                className="react-datepicker"
                selected={value ? new Date(value.toString()) : null}
                onChange={handleDateChange}
                dateFormat="dd-MM-yyyy"
                maxDate={new Date()}
                showYearDropdown
                scrollableYearDropdown
                placeholderText="Select your date of birth"
                customInput={<Input {...commonInputProps} size={rest.size || 'md'} />}
                withPortal
              />
            </div>
          );

        case 'textarea':
          return (
            <Textarea
              ref={ref as React.Ref<HTMLTextAreaElement>}
              {...getInputStyles(theme)}
              placeholder={placeholder}
              required={required}
              value={value as string}
              onChange={handleChange}
              rows={rest.rows}
            />
          );

        case 'password':
          return (
            <Stack w="100%">
              <PasswordInput {...commonInputProps} value={value as string} onChange={handleChange} />
              <PasswordStrengthMeter value={value?.toString()?.length || 0} />
            </Stack>
          );

        case 'checkbox':
          return (
            <Checkbox
              // w={'100px'}
              w={rest.size ? 'auto' : label ? '30px' : 'auto'}
              checked={checked}
              size={(rest.size as any) || 'xs'}
              inputProps={{
                onChange: (e: any) => handleBooleanChange(e.target.checked),
              }}
            />
          );

        case 'switch':
          return <Switch label={label} checked={checked} onChange={(e: any) => handleBooleanChange(e.target.checked)} />;

        default:
          return (
            <Input
              ref={ref as React.Ref<HTMLInputElement>}
              {...commonInputProps}
              type={type}
              value={value as string}
              onChange={handleChange}
            />
          );
      }
    };

    return (
      <CustomField
        labelColor={labelColor || theme.labelColor}
        name={rest.name as string}
        mt={mt}
        label={label || ''}
        helperText={error ? `Error: ${error}` : helperText}
        w="100%"
        type={type}
      >
        <InputGroup {...inputGroupProps}>{renderInput()}</InputGroup>
      </CustomField>
    );
  }
);

InputComponent.displayName = 'InputComponent';

export default InputComponent;
