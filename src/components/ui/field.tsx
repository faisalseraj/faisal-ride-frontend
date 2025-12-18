import * as React from 'react';

import { Box, Field as ChakraField, HStack, Text } from '@chakra-ui/react';

import { useColorModeValue } from '@/components/ui/color-mode';

export interface FieldProps extends Omit<ChakraField.RootProps, 'label'> {
  name: string;
  group?: string;
  label?: string | React.ReactNode;
  placeholder?: string;
  flex?: string;
  prefix?: any;
  suffix?: string | React.ReactNode;
  width?: string;
  height?: string;
  isDisabled?: boolean;
  hideErrorMessage?: boolean;
  marginBottom?: number;
  onChangeHandler?: () => void;
  readonly?: boolean;
  multiSelect?: boolean;
  blackLabel?: boolean;
  helperText?: string;
  errorText?: string;
  optionalText?: string;
  type?: any;
  labelColor?: any;
  noBorder?:boolean
}

export const Field = React.forwardRef<HTMLDivElement, FieldProps>(function Field(props, ref) {
  const { label, children, helperText, errorText, optionalText, bg, type, labelColor, noBorder, ...rest } = props;

  // Theme-aware colors
  const defaultLabelColor = useColorModeValue('gray.500', 'gray.400');
  const helperTextColor = useColorModeValue('gray.600', 'gray.400');
  const errorTextColor = useColorModeValue('red.500', 'red.400');
  const readonlyTextColor = useColorModeValue('gray.500', 'gray.400');
  const borderColor = useColorModeValue('gray', 'lightgray');

  return (
    <ChakraField.Root ref={ref} {...rest}>
      <Box {...(type === 'checkbox' ? { as: HStack, flexDir: 'row-reverse',  gap: 4 } : { width: '100%' })}>
        {label && (
          <ChakraField.Label
            minW={'250px'}
            w={'100%'}
            color={labelColor || defaultLabelColor}
            fontWeight={'700'}
            fontSize={{ md: 'sm', base: 'xs' }}
          >
            {label}
            {rest.readOnly ? (
              <Text as="span" fontSize={10} color={readonlyTextColor}>
                (Readonly)
              </Text>
            ) : null}
            <ChakraField.RequiredIndicator fallback={optionalText} />
          </ChakraField.Label>
        )}

        <Box
          w={type === 'checkbox' && label ? '30px' : 'auto'}
          borderRadius={'8px'}
          {...(bg ? { bg } : {})}
          border={type === 'checkbox' || type === 'switch' || noBorder ? 'none' : `1px solid ${borderColor}`}
        >
          {children}
        </Box>
      </Box>

      {helperText && <ChakraField.HelperText color={helperTextColor}>{helperText}</ChakraField.HelperText>}
      {errorText && <ChakraField.ErrorText color={errorTextColor}>{errorText}</ChakraField.ErrorText>}
    </ChakraField.Root>
  );
});
