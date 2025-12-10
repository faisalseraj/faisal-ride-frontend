'use client';

import 'react-datepicker/dist/react-datepicker.css';

import { IconButton, Input, InputProps, Stack, Textarea } from '@chakra-ui/react';
import { PasswordInput, PasswordStrengthMeter } from '../ui/password-input';
import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { BeatLoader } from 'react-spinners';
import { Calendar } from 'lucide-react';
import { Camera } from 'lucide-react';
import { Checkbox } from '../ui/checkbox';
import { ClickableMap } from '@/app/_components/maps/ClickableMap';
import { Field as CustomField } from '@/components/ui/field';
import DatePicker from 'react-datepicker';
import { InputGroup } from '../ui/input-group';
import { MapPin } from 'lucide-react';
import { Switch } from '../ui/switch';
import { get } from 'lodash';
import { getFieldName } from '../form';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useDebounce } from '@/app/_utils/useDebounced';
import { useFormContext } from 'react-hook-form';

interface CustomInputProps extends Omit<InputProps, 'onChange' | 'value'> {
  label: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  required?: boolean;
  name: string;
  helperText?: string;
  endElement?: any;
  endElementProps?: any;
  errorText?: string;
  startElement?: any;
  startElementProps?: any;
  skipDebounce?: boolean;
  forceMin?: any;
  valid?: string[];
  onFileUploadComplete?: any;
  onSelectLocation?: any;
  isLoading?: boolean;
  isDecimal?: boolean;
  labelColor?: any;
  value?: string | number | readonly string[] | boolean;
  checked?: boolean;
  error?: string;
  isDisabled?: boolean;
  passwordType?: 'signin' | 'signup';
}

// Theme-aware color hook

// Common input styles
const getInputStyles = (theme: any) => ({
  bg: theme.inputBg,
  color: theme.textColor,
  p: 2,
  border: `1px solid ${theme.borderColor}`,
  _focus: {
    border: `1px solid ${theme.focusBorderColor}`,
  },
});

const CustomDateInput = forwardRef<HTMLInputElement, any>(({ value, onClick, placeholder, theme }, ref) => {
  return (
    <InputGroup
      w="100%"
      height="auto"
      p={0.5}
      endElement={
        <IconButton onClick={onClick}>
          <Calendar />
        </IconButton>
      }
    >
      <Input ref={ref} value={value || ''} onClick={onClick} placeholder={placeholder} {...getInputStyles(theme)} />
    </InputGroup>
  );
});

const InputComponentControlled: React.FC<CustomInputProps> = ({
  label,
  required,
  name,
  checked,
  helperText,
  placeholder,
  mt = 4,
  type = 'text',
  errorText,
  endElementProps,
  endElement,
  startElement,
  startElementProps,
  skipDebounce = false,
  forceMin,
  valid,
  onFileUploadComplete,
  onSelectLocation,
  isLoading = false,
  isDecimal = false,
  labelColor,
  isDisabled = false,
  passwordType,
  ...rest
}) => {
  const form = useFormContext();
  const fieldName = getFieldName(name);
  const [isOpen, setIsOpen] = useState(false);
  const theme = {
    inputBg: useColorModeValue('white', 'gray.700'),
    borderColor: useColorModeValue('gray.300', 'gray.600'),
    focusBorderColor: useColorModeValue('blue.500', 'blue.400'),
    textColor: useColorModeValue('gray.900', 'gray.100'),
    placeholderColor: useColorModeValue('gray.500', 'gray.400'),
    labelColor: useColorModeValue('gray.700', 'gray.300'),
    loadingColor: useColorModeValue('black', 'white'),
  };
  // Memoized loading props
  const loadingProps = useMemo(
    () =>
      isLoading
        ? {
            startElement: <BeatLoader size={4} color={theme.loadingColor} />,
            readOnly: true,
          }
        : {},
    [isLoading, theme.loadingColor]
  );

  const [value, setInternalValue] = useState(() => {
    const formValue = form.getValues(name);
    if (type === 'number') {
      return Number(formValue || 0);
    }
    return formValue || '';
  });

  // Memoized change handler
  const onChange = useCallback((event: any) => {
    setInternalValue(event.target.value);
  }, []);

  const formValue = form.watch(name);
  const debouncedValue = useDebounce(value, 500);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const isFileSelectionInProgress = useRef(false);

  // Memoized file change handler
  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selected = e.target.files;
      if (!selected) return;
      
      // Prevent reopening dialog immediately after selection
      isFileSelectionInProgress.current = true;
      
      const fileArray = Array.from(selected);
      onFileUploadComplete?.(fileArray[0]);
      e.target.value = '';
      
      // Reset flag after a short delay to allow normal clicking again
      setTimeout(() => {
        isFileSelectionInProgress.current = false;
      }, 300);
    },
    [onFileUploadComplete]
  );

  // Handler to open file dialog with protection against double-click reopening
  const handleOpenFileDialog = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation();
    e?.preventDefault();
    
    // Prevent opening if we just selected a file
    if (isFileSelectionInProgress.current) {
      return;
    }
    
    if (inputRef.current) {
      inputRef.current.click();
    }
  }, []);

  useEffect(() => {
    const newValue = skipDebounce ? value : debouncedValue;
    if (valid && valid?.length > 0) {
      if (!valid?.includes(newValue)) {
        form.setError(
          name,
          { message: 'The value you have entered is not valid. Please enter a valid value.', type: '' },
          { shouldFocus: true }
        );
      } else {
        form.setValue(name, newValue, { shouldDirty: true, shouldTouch: true });
      }
    } else if (forceMin && newValue < forceMin) {
      setInternalValue(forceMin);
      form.setError(
        name,
        {
          message:
            'Apartments length cannot be decreased as it can cause removal of apartments, Minimum apartments value is ' +
            forceMin,
          type: '',
        },
        { shouldFocus: true }
      );
      return;
    } else {
      if (newValue !== undefined && newValue !== '' && newValue !== formValue) {
        form.setValue(name, newValue, { shouldDirty: true, shouldTouch: true });
      }
    }
  }, [debouncedValue, value, skipDebounce, formValue, valid, forceMin, form, name]);

  useEffect(() => {
    if (value !== formValue && !skipDebounce) {
      const newValue = formValue !== undefined ? formValue : type === 'number' ? 0 : '';
      setInternalValue(newValue);
    }
  }, [formValue, skipDebounce, type]);

  const error = get(form.formState.errors, fieldName)?.message;

  // Memoized location close handler
  const onClose = useCallback(
    (latLng: string) => {
      setIsOpen(false);
      onSelectLocation?.(latLng);
    },
    [onSelectLocation]
  );

  // Memoized decimal props
  const decimalProps = useMemo(
    () => (type === 'number' && isDecimal ? { step: 'any', inputMode: 'decimal' as const } : {}),
    [type, isDecimal]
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

  CustomDateInput.displayName = 'CustomDateInput';

  return (
    <>
      {type === 'camera' ? (
        <input ref={inputRef} type="file" accept="image/*" multiple={false} hidden onChange={handleFileChange} />
      ) : null}

      {isOpen && type === 'location' ? <ClickableMap isOpen={isOpen} onClose={onClose} /> : null}

      <CustomField
        name={name}
        mt={mt}
        labelColor={labelColor || theme.labelColor}
        label={label}
        readOnly={rest.readOnly}
        helperText={error ? `Error: ${error}` : helperText}
        errorText={error as string}
        invalid={error !== undefined}
        w="100%"
        type={type}
        {...loadingProps}
        {...(type === 'switch' ? {} : { bg: theme.inputBg })}
      >
        {type === 'date' || type === 'date-time' ? (
          <div className="date-picker-wrapper">
            <DatePicker
              className="react-datepicker"
              selected={value ? new Date(value.toString()) : null}
              onChange={(date: Date | null) => {
                if (date) {
                  const dateValue = type === 'date' ? date.toISOString().split('T')[0] : date.toISOString();
                  onChange({ target: { value: dateValue } });
                }
              }}
              dateFormat={type === 'date-time' ? 'dd-MM-yyyy HH:mm' : 'dd-MM-yyyy'}
              showYearDropdown
              scrollableYearDropdown
              placeholderText={placeholder}
              customInput={<CustomDateInput placeholder={placeholder} theme={theme} />}
              withPortal
              showTimeSelect={type === 'date-time'}
              timeFormat="HH:mm"
              timeIntervals={15}
            />
          </div>
        ) : type === 'textarea' ? (
          <InputGroup w="100%" height="auto" p={0.5}>
            <Textarea
              {...getInputStyles(theme)}
              placeholder={placeholder}
              value={(value as string) || ''}
              required={required}
              {...form.register(fieldName, { valueAsNumber: type === 'number' })}
              resize="vertical"
              onChange={onChange}
            />
          </InputGroup>
        ) : type === 'password' ? (
          <Stack gapY="4" w="100%" bg="unset !important" borderRadius="8px">
            <PasswordInput
              {...getInputStyles(theme)}
              placeholder={placeholder}
              value={(value as string) || ''}
              required={required}
              {...form.register(fieldName, { valueAsNumber: type === 'number' })}
              onChange={onChange}
            />
            {passwordType !== 'signin' && (
              <PasswordStrengthMeter bg="unset !important" value={value?.toString()?.length || 0} />
            )}
          </Stack>
        ) : type === 'checkbox' ? (
          <Checkbox
            checked={checked}
            onChange={(event: any) => {
              onChange({ ...event, target: { value: event.target.checked ? 'on' : 'off' } });
            }}
          />
        ) : type === 'switch' ? (
          <Switch
            label={label}
            checked={checked || value === 'on' || value === true}
            onChange={(event: any) => {
              onChange({ ...event, target: { value: event.target.checked ? 'on' : 'off' } });
            }}
          />
        ) : type === 'camera' ? (
          <InputGroup
            endElement={
              <IconButton onClick={handleOpenFileDialog}>
                <Camera size={24} />
              </IconButton>
            }
            {...loadingProps}
            w="100%"
            p={0.5}
            onClick={rest.readOnly ? handleOpenFileDialog : undefined}
            cursor={rest.readOnly ? 'pointer' : 'default'}
          >
            <Input
              {...getInputStyles(theme)}
              ml={type === 'phone' || startElement ? 8 : 2}
              type={type}
              placeholder={placeholder}
              value={(value as string) || ''}
              required={required}
              readOnly={rest.readOnly}
              cursor={rest.readOnly ? 'pointer' : 'text'}
              onClick={rest.readOnly ? handleOpenFileDialog : undefined}
              {...form.register(fieldName, { valueAsNumber: type === 'number' })}
              onChange={onChange}
            />
          </InputGroup>
        ) : type === 'location' ? (
          <InputGroup
            endElement={
              <IconButton onClick={() => setIsOpen(true)}>
                <MapPin size={24} />
              </IconButton>
            }
            {...loadingProps}
            w="100%"
            p={0.5}
          >
            <Input
              {...getInputStyles(theme)}
              ml={type === 'phone' || startElement ? 8 : 2}
              type={type}
              placeholder={placeholder}
              value={(value as string) || ''}
              required={required}
              {...form.register(fieldName, { valueAsNumber: type === 'number' })}
              onChange={onChange}
            />
          </InputGroup>
        ) : (
          <InputGroup
            {...(endElement ? { endElement } : {})}
            {...(endElementProps ? { endElementProps } : {})}
            {...(startElement ? { startElement } : type === 'phone' ? { startElement: '+1' } : {})}
            {...loadingProps}
            w="100%"
            p={0.5}
          >
            <Input
              {...getInputStyles(theme)}
              ml={type === 'phone' || startElement ? 8 : 2}
              type={type}
              placeholder={placeholder}
              value={(value as string) || ''}
              size={{ md: 'sm', base: 'xs' }}
              required={required}
              {...decimalProps}
              {...form.register(fieldName, { valueAsNumber: type === 'number' })}
              onChange={onChange}
            />
          </InputGroup>
        )}
      </CustomField>
    </>
  );
};

export default InputComponentControlled;
