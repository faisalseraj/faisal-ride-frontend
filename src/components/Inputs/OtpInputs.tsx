// import { PinInput } from "../ui/pin-input";
// import { Box, usePinInput } from "@chakra-ui/react";
import { ButtonGroup, PinInput, Stack, usePinInput } from '@chakra-ui/react';
import { Button } from '@/components/ui/button';
import { useEffect, useRef, useState } from 'react';
import { useColorModeValue } from '@/components/ui/color-mode';

interface OTPInputProps {
  onComplete: (details: { value: string[]; valueAsString: string }) => void;
  otpColor?: string;
  width?: any;
  height?: any;
  size?: any;
  isLoading?: boolean;
  fontSize?: any;
  defaultActiveIndex?: number;
}
export const OTPInputV2 = ({
  onComplete,
  otpColor = 'red.600',
  width = '3rem',
  height = '3rem',
  fontSize = 'xl',
  isLoading = false,
  defaultActiveIndex = 0,
}: OTPInputProps) => {
  const store = usePinInput();

  // Theme-aware colors
  const bgColor = useColorModeValue('white', 'gray.700');
  const textColor = useColorModeValue('gray.900', 'gray.100');
  const borderColor = useColorModeValue('gray.300', 'gray.600');
  const focusBorderColor = useColorModeValue('blue.500', 'blue.400');

  useEffect(() => {
    if (store.valueAsString.length === 4 && !isLoading) {
      onComplete({
        value: store.value,
        valueAsString: store.valueAsString,
      });

      setTimeout(() => {
        store.clearValue();
      }, 100);
    }
  }, [store, isLoading]);
  
  const commongProps: any = {
    type: 'tel',
    inputMode: 'numeric',
    pattern: '[0-9]*',
    color: textColor,
    bg: bgColor,
    border: '1px solid',
    borderColor: borderColor,
    _focus: {
      borderColor: focusBorderColor,
      boxShadow: `0 0 0 1px ${focusBorderColor}`,
    },
    width: width,
    height: height,
    fontSize: fontSize,
  };
  return (
    <PinInput.RootProvider value={store} color={otpColor}>
      <PinInput.Control>
        {Array.from({ length: 4 }).map((_, index) => (
          <PinInput.Input key={index} index={index} autoFocus={index === defaultActiveIndex} {...commongProps} />
        ))}
      </PinInput.Control>
    </PinInput.RootProvider>
  );
};

export const NewInputComponent = ({
  onComplete,
  otpColor = 'red.600',
  width = '5rem',
  height = '5rem',
  fontSize = 'xl',
  isLoading = false,
  skipReset,
  defaultActiveIndex = 0,
}: any) => {
  const [value, setValue] = useState(['', '', '', '']);

  // Theme-aware colors
  const bgColor = useColorModeValue('white', 'gray.700');
  const textColor = useColorModeValue('gray.900', 'gray.100');
  const borderColor = useColorModeValue('gray.300', 'gray.600');
  const focusBorderColor = useColorModeValue('blue.500', 'blue.400');

  useEffect(() => {
    if (value.join('').length === 4 && !isLoading) {
      onComplete({
        value: value,
        valueAsString: value.join(''),
      });
      if (!skipReset) {
        setValue(['', '', '', '']);
      }
    }
  }, [value, onComplete]);
  
  const commongProps: any = {
    type: 'tel',
    inputMode: 'numeric',
    pattern: '[0-9]*',
    color: textColor,
    bg: bgColor,
    border: '1px solid',
    outline: 'none',
    borderColor: borderColor,
    _focus: {
      borderColor: focusBorderColor,
      boxShadow: `0 0 0 1px ${focusBorderColor}`,
    },
    width: width,
    height: height,
    fontSize: fontSize,
  };
  return (
    <PinInput.Root otp value={value} onValueChange={(e: any) => setValue(e.value)}>
      <PinInput.HiddenInput />
      <PinInput.Control gap={4} display={'flex'}>
        <PinInput.Input index={0} {...commongProps} />
        <PinInput.Input index={1} {...commongProps} />
        <PinInput.Input index={2} {...commongProps} />
        <PinInput.Input index={3} {...commongProps} />
      </PinInput.Control>
    </PinInput.Root>
  );
};
