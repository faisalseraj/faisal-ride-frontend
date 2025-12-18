'use client';

import 'react-datepicker/dist/react-datepicker.css';

import DialogComponent from '@/components/Modal/DialogComponent';
import { IconButton, Input, InputGroup, InputProps, Stack, Textarea } from '@chakra-ui/react';
import { PasswordInput, PasswordStrengthMeter } from '../ui/password-input';
import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { BeatLoader } from 'react-spinners';
import { Box } from '@chakra-ui/react';
import { Calendar } from 'lucide-react';
import { Camera } from 'lucide-react';
import { Checkbox } from '../ui/checkbox';
import { ClickableMap } from '@/app/_components/maps/ClickableMap';
import { Field as CustomField } from '@/components/ui/field';
import DatePicker from 'react-datepicker';
import { MapPin } from 'lucide-react';
import { Switch } from '../ui/switch';
import { format } from 'date-fns';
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
  noBorder?: boolean;
}

// Common input styles
const getInputStyles = (theme: any) => ({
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
  _focusVisible: {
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
  noBorder = false,
  ...rest
}) => {
  const form = useFormContext();
  const fieldName = getFieldName(name);
  const [isOpen, setIsOpen] = useState(false);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showTimeSelection, setShowTimeSelection] = useState(false);
  const theme = {
    inputBg: useColorModeValue('white', 'gray.700'),
    borderColor: useColorModeValue('gray.300', 'gray.600'),
    focusBorderColor: useColorModeValue('blue.500', 'blue.400'),
    textColor: useColorModeValue('gray.900', 'gray.100'),
    placeholderColor: useColorModeValue('gray.500', 'gray.400'),
    labelColor: useColorModeValue('gray.700', 'gray.300'),
    loadingColor: useColorModeValue('black', 'white'),
  };

  // Date picker dialog theme colors
  const dialogBgColor = useColorModeValue('white', 'gray.800');
  const dialogTextColor = useColorModeValue('gray.900', 'gray.100');
  const calendarIconColor = useColorModeValue('gray.500', 'gray.400');
  const calendarIconHoverBg = useColorModeValue('gray.100', 'gray.700');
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

  // Memoized date-only change handler (for type='date')
  const handleDateOnlyChange = useCallback(
    (date: Date | null) => {
      if (date) {
        const dateValue = date.toISOString().split('T')[0]; // YYYY-MM-DD format
        onChange({ target: { value: dateValue } });
        setIsDatePickerOpen(false);
      }
    },
    [onChange]
  );

  // Memoized date change handler (for type='date-time')
  const handleDateChange = useCallback(
    (date: Date | null) => {
      if (date) {
        setSelectedDate(date);
        // Show time selection after date is selected
        setShowTimeSelection(true);
      }
    },
    []
  );

  // Memoized time change handler (for type='date-time')
  const handleTimeChange = useCallback(
    (time: Date | null) => {
      if (time && selectedDate) {
        // Combine date and time
        const combinedDateTime = new Date(selectedDate);
        combinedDateTime.setHours(time.getHours());
        combinedDateTime.setMinutes(time.getMinutes());
        combinedDateTime.setSeconds(0);
        combinedDateTime.setMilliseconds(0);

        // Validate that the selected date-time is in the future
        const now = new Date();
        if (combinedDateTime <= now) {
          // If selected time is in the past, don't update
          return;
        }

        // Format as ISO string (YYYY-MM-DDTHH:mm:ss)
        const dateTimeValue = combinedDateTime.toISOString();
        onChange({ target: { value: dateTimeValue } });
        
        // Close dialog after time selection
        setIsDatePickerOpen(false);
        setShowTimeSelection(false);
        setSelectedDate(null);
      }
    },
    [selectedDate, onChange]
  );

  // Handle dialog close
  const handleDialogClose = useCallback((details: { open: boolean }) => {
    setIsDatePickerOpen(details.open);
    if (!details.open) {
      setShowTimeSelection(false);
      setSelectedDate(null);
    }
  }, []);

  // Memoized common input props
  const commonInputProps = useMemo(
    () => {
      const baseStyles = getInputStyles(theme);
      return {
        ...baseStyles,
        placeholder,
        required,
        disabled: isDisabled || isLoading,
        ...rest,
      };
    },
    [theme, placeholder, required, isDisabled, isLoading, noBorder, rest]
  );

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
        noBorder={noBorder}
        {...loadingProps}
        {...(type === 'switch' ? {} : { bg: theme.inputBg })}
      >
        {type === 'date' ? (
          <>
            {/* Format date-only value for display (YYYY-MM-DD to dd-MM-yyyy) */}
            {(() => {
              const formatDateOnlyForDisplay = (dateValue: string | number | readonly string[] | boolean | undefined): string => {
                if (!dateValue) return '';
                const dateStr = dateValue.toString();
                
                // Handle date-only format (YYYY-MM-DD)
                if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
                  const [year, month, day] = dateStr.split('-');
                  return `${day}-${month}-${year}`;
                }
                
                // If it's a datetime, extract just the date part
                if (dateStr.includes('T')) {
                  const [datePart] = dateStr.split('T');
                  const [year, month, day] = datePart.split('-');
                  return `${day}-${month}-${year}`;
                }
                
                return dateStr;
              };

              // Get current date value for DatePicker
              const getCurrentDate = (): Date | null => {
                if (!value) return null;
                const dateStr = value.toString();
                if (dateStr.includes('T')) {
                  return new Date(dateStr.split('T')[0]);
                }
                if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
                  return new Date(dateStr);
                }
                return null;
              };

              return (
                <>
                  <InputGroup
                    {...(endElement
                      ? { endElement }
                      : {
                          endElement: (
                            <IconButton
                              aria-label="Open calendar"
                              variant="ghost"
                              size="sm"
                              color={calendarIconColor}
                              onClick={() => setIsDatePickerOpen(true)}
                              _hover={{
                                bg: calendarIconHoverBg,
                              }}
                              cursor="pointer"
                            >
                              <Calendar size={18} />
                            </IconButton>
                          ),
                        })}
                  >
                    <Input
                      {...commonInputProps}
                      size={rest.size || 'md'}
                      value={formatDateOnlyForDisplay(value)}
                      placeholder={placeholder}
                      readOnly
                      cursor="pointer"
                      onClick={() => setIsDatePickerOpen(true)}
                      onChange={() => {}} // Prevent warnings
                      data-no-border={noBorder ? 'true' : undefined}
                    />
                  </InputGroup>
                  <DialogComponent
                    isOpen={isDatePickerOpen}
                    onOpenChange={handleDialogClose}
                    title="Select Date"
                    size="sm"
                  >
                    <Box 
                      display="flex" 
                      justifyContent="center" 
                      className="date-picker-dialog-content"
                      p={2}
                    >
                      <DatePicker
                        className="react-datepicker"
                        selected={getCurrentDate()}
                        onChange={handleDateOnlyChange}
                        dateFormat="dd-MM-yyyy"
                        maxDate={new Date()}
                        showYearDropdown
                        scrollableYearDropdown
                        inline
                      />
                    </Box>
                  </DialogComponent>
                </>
              );
            })()}
          </>
        ) : type === 'date-time' ? (
          <>
            {(() => {
              // Format date-time value for display (YYYY-MM-DDTHH:mm:ss to dd-MM-yyyy HH:mm)
              const formatDateTimeForDisplay = (dateValue: string | number | readonly string[] | boolean | undefined): string => {
                if (!dateValue) return '';
                const dateStr = dateValue.toString();
                
                // Handle ISO datetime format (YYYY-MM-DDTHH:mm:ss or YYYY-MM-DDTHH:mm)
                if (dateStr.includes('T')) {
                  return format(new Date(dateStr), 'dd-MM-yyyy HH:mm');
                }
                
                // Handle date-only format (YYYY-MM-DD) - show date only if no time
                if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
                  return format(new Date(dateStr), 'dd-MM-yyyy');
                }
                
                return dateStr;
              };

              // Get current date-time value for DatePicker
              const getCurrentDateTime = (): Date | null => {
                if (!value) return null;
                const dateStr = value.toString();
                if (dateStr.includes('T')) {
                  return new Date(dateStr);
                }
                if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
                  return new Date(dateStr);
                }
                return null;
              };

              // Get minimum date from props or default to today
              const getMinDate = (): Date => {
                const today = new Date();
                today.setHours(0, 0, 0, 0); // Set to start of today
                
                if (rest.min) {
                  const minDateStr = rest.min.toString();
                  if (minDateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
                    const minDate = new Date(minDateStr);
                    minDate.setHours(0, 0, 0, 0);
                    // Use the later of today or the provided min date
                    return minDate > today ? minDate : today;
                  }
                }
                return today; // Default to today
              };

              const minDate = getMinDate();
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              const isTodaySelected = selectedDate && 
                selectedDate.toDateString() === today.toDateString();

              // Get date for time picker (set to current time if today, otherwise noon)
              const getTimePickerDate = (): Date => {
                if (selectedDate) {
                  const date = new Date(selectedDate);
                  if (isTodaySelected) {
                    // If today is selected, set to current time (rounded up to next 15 min interval)
                    const now = new Date();
                    const minutes = now.getMinutes();
                    const roundedMinutes = Math.ceil(minutes / 15) * 15;
                    date.setHours(now.getHours(), roundedMinutes > 59 ? 0 : roundedMinutes, 0, 0);
                    if (roundedMinutes > 59) {
                      date.setHours(date.getHours() + 1, 0, 0, 0);
                    }
                  } else {
                    date.setHours(12, 0, 0, 0);
                  }
                  return date;
                }
                const now = new Date();
                const minutes = now.getMinutes();
                const roundedMinutes = Math.ceil(minutes / 15) * 15;
                now.setHours(now.getHours(), roundedMinutes > 59 ? 0 : roundedMinutes, 0, 0);
                if (roundedMinutes > 59) {
                  now.setHours(now.getHours() + 1, 0, 0, 0);
                }
                return now;
              };

              return (
                <>
                  <InputGroup
                    {...(endElement
                      ? { endElement }
                      : {
                          endElement: (
                            <IconButton
                              aria-label="Open calendar"
                              variant="ghost"
                              size="sm"
                              color={calendarIconColor}
                              onClick={() => setIsDatePickerOpen(true)}
                              _hover={{
                                bg: calendarIconHoverBg,
                              }}
                              cursor="pointer"
                            >
                              <Calendar size={18} />
                            </IconButton>
                          ),
                        })}
                  >
                    <Input
                      {...commonInputProps}
                      size={rest.size || 'md'}
                      value={formatDateTimeForDisplay(value)}
                      placeholder={placeholder}
                      readOnly
                      cursor="pointer"
                      onClick={() => setIsDatePickerOpen(true)}
                      onChange={() => {}} // Prevent warnings
                      data-no-border={noBorder ? 'true' : undefined}
                    />
                  </InputGroup>
                  <DialogComponent
                    isOpen={isDatePickerOpen}
                    onOpenChange={handleDialogClose}
                    title={showTimeSelection ? "Select Time" : "Select Date"}
                    size={showTimeSelection ? "xs" : "sm"}
                  >
                    {!showTimeSelection ? (
                      <Box 
                        display="flex" 
                        justifyContent="center" 
                        className="date-picker-dialog-content"
                        p={2}
                      >
                        <DatePicker
                          className="react-datepicker"
                          selected={selectedDate || getCurrentDateTime()}
                          onChange={handleDateChange}
                          dateFormat="dd-MM-yyyy"
                          minDate={minDate}
                          filterDate={(date) => {
                            const dateToCheck = new Date(date);
                            dateToCheck.setHours(0, 0, 0, 0);
                            const minDateToCheck = new Date(minDate);
                            minDateToCheck.setHours(0, 0, 0, 0);
                            return dateToCheck.getTime() >= minDateToCheck.getTime();
                          }}
                          excludeDates={(() => {
                            // Exclude all dates before minDate
                            const excluded: Date[] = [];
                            const checkDate = new Date(minDate);
                            checkDate.setDate(checkDate.getDate() - 1);
                            const startDate = new Date(2020, 0, 1); // Start from 2020
                            while (checkDate >= startDate) {
                              excluded.push(new Date(checkDate));
                              checkDate.setDate(checkDate.getDate() - 1);
                            }
                            return excluded;
                          })()}
                          showYearDropdown
                          scrollableYearDropdown
                          inline
                        />
                      </Box>
                    ) : (
                      <Box 
                        display="flex" 
                        flexDirection="column" 
                        alignItems="center" 
                        gap={4} 
                        className="time-picker-dialog-content"
                        p={2}
                      >
                        <DatePicker
                          className="react-datepicker"
                          selected={getTimePickerDate()}
                          onChange={handleTimeChange}
                          showTimeSelect
                          showTimeSelectOnly
                          timeIntervals={15}
                          timeCaption="Time"
                          dateFormat="HH:mm"
                          minTime={isTodaySelected ? (() => {
                            const minTimeDate = new Date(selectedDate!);
                            const now = new Date();
                            // Round up to next 15-minute interval
                            const minutes = now.getMinutes();
                            const roundedMinutes = Math.ceil(minutes / 15) * 15;
                            minTimeDate.setHours(now.getHours(), roundedMinutes > 59 ? 0 : roundedMinutes, 0, 0);
                            if (roundedMinutes > 59) {
                              minTimeDate.setHours(minTimeDate.getHours() + 1, 0, 0, 0);
                            }
                            return minTimeDate;
                          })() : undefined}
                          maxTime={undefined}
                          inline
                        />
                      </Box>
                    )}
                  </DialogComponent>
                </>
              );
            })()}
          </>
        ) : type === 'textarea' ? (
          <InputGroup w="100%" height="auto" p={0.5}>
            <Textarea
              {...commonInputProps as any}
              placeholder={placeholder}
              value={(value as string) || ''}
              required={required}
              {...form.register(fieldName)}
              resize="vertical"
              onChange={onChange}
            />
          </InputGroup>
        ) : type === 'password' ? (
          <Stack gapY="4" w="100%" bg="unset !important" borderRadius="8px">
            <PasswordInput
              {...commonInputProps}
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
              {...commonInputProps}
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
              data-no-border={noBorder ? 'true' : undefined}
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
              {...commonInputProps}
              ml={type === 'phone' || startElement ? 8 : 2}
              type={type}
              placeholder={placeholder}
              value={(value as string) || ''}
              required={required}
              {...form.register(fieldName, { valueAsNumber: type === 'number' })}
              onChange={onChange}
              data-no-border={noBorder ? 'true' : undefined}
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
              {...commonInputProps}
              ml={type === 'phone' || startElement ? 8 : 2}
              type={type}
              placeholder={placeholder}
              value={(value as string) || ''}
              size={{ md: 'sm', base: 'xs' }}
              required={required}
              {...decimalProps}
              {...form.register(fieldName, { valueAsNumber: type === 'number' })}
              onChange={onChange}
              data-no-border={noBorder ? 'true' : undefined}
            />
          </InputGroup>
        )}
      </CustomField>
    </>
  );
};

export default InputComponentControlled;
