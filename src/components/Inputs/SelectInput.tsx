import { Box, Stack, Text } from '@chakra-ui/react';

import AsyncSelect from 'react-select/async';
import React from 'react';
import Select from 'react-select';
import { useColorModeValue } from '@/components/ui/color-mode';

// import { ColourOption, colourOptions } from '../data';

export const SelectAsync = ({
  options,
  onChange,
  label,
  defaultValue,
  height = '40px',
}: {
  options: any;
  onChange: any;
  label?: string;
  defaultValue?: any;
  height?: string;
}) => {
  // Theme-aware colors matching other inputs
  const bgColor = useColorModeValue('white', 'gray.700');
  const textColor = useColorModeValue('gray.900', 'gray.100');
  const borderColor = useColorModeValue('gray.300', 'gray.600');
  const focusBorderColor = useColorModeValue('blue.500', 'blue.400');
  const menuBg = useColorModeValue('white', 'gray');
  const optionHoverBg = useColorModeValue('gray.50', 'gray.600');
  const labelColor = useColorModeValue('gray.700', 'gray.300');
  const placeholderColor = useColorModeValue('gray.500', 'gray.400');
  const menuBorderColor = useColorModeValue('gray.300', 'gray.600');
  const menuShadow = useColorModeValue('0 4px 6px -1px rgba(0, 0, 0, 0.1)', '0 4px 6px -1px rgba(0, 0, 0, 0.3)');

  return (
    <Box>
      {label && (
        <Text mb={2} fontSize={'sm'} color={labelColor} fontWeight={'700'}>
          {label}
        </Text>
      )}

      <AsyncSelect
        cacheOptions
        menuPosition="fixed"
        defaultValue={defaultValue || options?.[0]}
        defaultOptions
        loadOptions={options}
        onChange={onChange}
        styles={{
          control: (provided, state) => ({
            ...provided,
            minHeight: height,
            height: height,
            backgroundColor: bgColor,
            borderColor: state.isFocused ? focusBorderColor : borderColor,
            borderWidth: '2px',
            borderRadius: '8px',
            boxShadow: state.isFocused ? `0 0 0 3px ${focusBorderColor}20` : 'none',
            '&:hover': {
              borderColor: state.isFocused ? focusBorderColor : `${focusBorderColor}60`,
            },
            '&:focus-within': {
              borderColor: focusBorderColor,
              boxShadow: `0 0 0 3px ${focusBorderColor}20`,
            },
          }),
          valueContainer: (provided) => ({
            ...provided,
            height: height,
            padding: '0 8px',
          }),
          input: (provided) => ({
            ...provided,
            margin: 0,
            padding: 0,
            color: textColor,
          }),
          indicatorsContainer: (provided) => ({
            ...provided,
            height: height,
          }),
          menu: (provided) => ({
            ...provided,
            backgroundColor: menuBg,
            border: `1px solid ${menuBorderColor}`,
            boxShadow: menuShadow,
            zIndex: 9999,
          }),
          option: (provided, state) => ({
            ...provided,
            backgroundColor: state.isFocused ? optionHoverBg : 'transparent',
            color: textColor,
            '&:hover': {
              backgroundColor: optionHoverBg,
            },
          }),
          singleValue: (provided) => ({
            ...provided,
            color: textColor,
          }),
          placeholder: (provided) => ({
            ...provided,
            color: placeholderColor,
          }),
        }}
      />
    </Box>
  );
};

// import { ColourOption, colourOptions } from '../data';

export const SimpleSelect = React.memo(
  ({ options, onChange, label, defaultValue }: { options: any; onChange: any; label?: string; defaultValue?: any }) => {
    // Theme-aware colors matching other inputs
    const bgColor = useColorModeValue('white', 'gray.700');
    const textColor = useColorModeValue('gray.900', 'gray.100');
    const borderColor = useColorModeValue('gray.300', 'gray.600');
    const focusBorderColor = useColorModeValue('blue.500', 'blue.400');
    const menuBg = useColorModeValue('white', 'gray');
    const optionHoverBg = useColorModeValue('gray.50', 'gray.600');
    const labelColor = useColorModeValue('gray.700', 'gray.300');
    const placeholderColor = useColorModeValue('gray.500', 'gray.400');
    const menuBorderColor = useColorModeValue('gray.300', 'gray.600');
    const menuShadow = useColorModeValue('0 4px 6px -1px rgba(0, 0, 0, 0.1)', '0 4px 6px -1px rgba(0, 0, 0, 0.3)');

    return (
      <Stack justifyContent={'space-around'}>
        {label && (
          <Text fontSize={'xs'} color={labelColor} fontWeight={'700'}>
            {label}
          </Text>
        )}
        <Select 
          menuPosition="fixed" 
          options={options} 
          onChange={onChange} 
          defaultValue={defaultValue || options?.[0]}
          styles={{
            control: (provided, state) => ({
              ...provided,
              minHeight: '40px',
              height: '40px',
              backgroundColor: bgColor,
              borderColor: state.isFocused ? focusBorderColor : borderColor,
              borderWidth: '2px',
              borderRadius: '8px',
              boxShadow: state.isFocused ? `0 0 0 3px ${focusBorderColor}20` : 'none',
              '&:hover': {
                borderColor: state.isFocused ? focusBorderColor : `${focusBorderColor}60`,
              },
              '&:focus-within': {
                borderColor: focusBorderColor,
                boxShadow: `0 0 0 3px ${focusBorderColor}20`,
              },
            }),
            valueContainer: (provided) => ({
              ...provided,
              height: '40px',
              padding: '0 8px',
            }),
            indicatorsContainer: (provided) => ({
              ...provided,
              height: '40px',
            }),
            input: (provided) => ({
              ...provided,
              color: textColor,
            }),
            menu: (provided) => ({
              ...provided,
              backgroundColor: menuBg,
              border: `1px solid ${menuBorderColor}`,
              boxShadow: menuShadow,
              zIndex: 9999,
            }),
            option: (provided, state) => ({
              ...provided,
              backgroundColor: state.isFocused ? optionHoverBg : 'transparent',
              color: textColor,
              '&:hover': {
                backgroundColor: optionHoverBg,
              },
            }),
            singleValue: (provided) => ({
              ...provided,
              color: textColor,
            }),
            placeholder: (provided) => ({
              ...provided,
              color: placeholderColor,
            }),
          }}
        />
      </Stack>
    );
  }
);
