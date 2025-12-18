'use client';

import 'react-datepicker/dist/react-datepicker.css';

import DialogComponent from '@/components/Modal/DialogComponent';
import { IconButton, Input, InputGroup, InputProps, Stack, Textarea } from '@chakra-ui/react';
import { PasswordInput, PasswordStrengthMeter } from '../ui/password-input';
import { forwardRef, useCallback, useEffect, useMemo, useState } from 'react';

import { Box } from '@chakra-ui/react';
import { Calendar } from 'lucide-react';
import { Checkbox } from '../ui/checkbox';
import { Field as CustomField } from '@/components/ui/field';
import DatePicker from 'react-datepicker';
import { Switch } from '../ui/switch';
import { useColorModeValue } from '@/components/ui/color-mode';
import { format } from 'date-fns';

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
  noBorder?: boolean;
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
      noBorder = false,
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
    const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [showTimeSelection, setShowTimeSelection] = useState(false);

    // Date picker dialog theme colors
    const dialogBgColor = useColorModeValue('white', 'gray.800');
    const dialogTextColor = useColorModeValue('gray.900', 'gray.100');
    const calendarIconColor = useColorModeValue('gray.500', 'gray.400');
    const calendarIconHoverBg = useColorModeValue('gray.100', 'gray.700');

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

    // Memoized date-only change handler (for type='date')
    const handleDateOnlyChange = useCallback(
      (date: Date | null) => {
        if (date) {
          const dateValue = date.toISOString().split('T')[0]; // YYYY-MM-DD format
          setValue(dateValue);
          
          // Create a synthetic event for consistency
          const syntheticEvent = {
            target: { value: dateValue },
          } as React.ChangeEvent<HTMLInputElement>;
          onChange?.(syntheticEvent);
          
          // Close dialog after date selection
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
          setValue(dateTimeValue);
          
          // Create a synthetic event for consistency
          const syntheticEvent = {
            target: { value: dateTimeValue },
          } as React.ChangeEvent<HTMLInputElement>;
          onChange?.(syntheticEvent);
          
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
    // Memoized input group props
    const inputGroupProps = useMemo(
      () => ({
        ...(startElement && { startElement }),
        ...(endElement && { endElement }),
      }),
      [startElement, endElement]
    );

    // Centralized date range logic for both date and date-time types
    const getMinDate = useCallback((): Date => {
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
    }, [rest.min]);

    const getMaxDate = useCallback((): Date => {
      if (rest.max) {
        const maxDateStr = rest.max.toString();
        if (maxDateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
          const maxDate = new Date(maxDateStr);
          maxDate.setHours(23, 59, 59, 999);
          return maxDate;
        }
      }
      // Default: 30 years from today
      const maxDate = new Date();
      maxDate.setFullYear(maxDate.getFullYear() + 30);
      maxDate.setHours(23, 59, 59, 999);
      return maxDate;
    }, [rest.max]);

    // Memoize min and max dates
    const minDate = useMemo(() => getMinDate(), [getMinDate]);
    const maxDate = useMemo(() => getMaxDate(), [getMaxDate]);

    // Render different input types
    const renderInput = () => {
      switch (type) {
        case 'date':
          // Format date-only value for display (YYYY-MM-DD to dd-MM-yyyy)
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
                  ? inputGroupProps
                  : {
                      ...inputGroupProps,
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
                <Box display="flex" justifyContent="center" className="date-picker-dialog-content" p={2}>
                  <DatePicker
                    className="react-datepicker"
                    selected={getCurrentDate()}
                    onChange={handleDateOnlyChange}
                    dateFormat="dd-MM-yyyy"
                    showYearDropdown
                    minDate={minDate}
                    maxDate={maxDate}
                    scrollableYearDropdown
                    inline
                  />
                </Box>
              </DialogComponent>
            </>
          );

        case 'date-time':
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
                  ? inputGroupProps
                  : {
                      ...inputGroupProps,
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
                  <Box display="flex" justifyContent="center" className="date-picker-dialog-content" p={2}>
                    <DatePicker
                      className="react-datepicker"
                      selected={selectedDate || getCurrentDateTime()}
                      onChange={handleDateChange}
                      dateFormat="dd-MM-yyyy"
                      minDate={minDate}
                      maxDate={maxDate}
                      showYearDropdown
                      scrollableYearDropdown
                      inline
                    />
                  </Box>
                ) : (
                  <Box display="flex" flexDirection="column" alignItems="center" gap={4} className="time-picker-dialog-content" p={2}>
                    <DatePicker
                      className="react-datepicker"
                      selected={getTimePickerDate()}
                      onChange={handleTimeChange}
                      showTimeSelect
                      showTimeSelectOnly
                      timeIntervals={15}
                      timeCaption="Time"
                      dateFormat="HH:mm"
                      inline
                    />
                  </Box>
                )}
              </DialogComponent>
            </>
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
              data-no-border={noBorder ? 'true' : undefined}
            />
          );
      }
    };

    return (
      <CustomField
        labelColor={labelColor || theme.labelColor}
        name={rest.name as string}
        mt={mt}
        // zIndex={0}
        label={label || ''}
        helperText={error ? `Error: ${error}` : helperText}
        w="100%"
        type={type}
        noBorder={noBorder}
      >
        <InputGroup {...inputGroupProps}>{renderInput()}</InputGroup>
      </CustomField>
    );
  }
);

InputComponent.displayName = 'InputComponent';

export default InputComponent;
