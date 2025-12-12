"use client"; // Allowing the use of React hooks

import * as React from "react"

import { Switch as ChakraSwitch } from "@chakra-ui/react"

export interface SwitchProps extends ChakraSwitch.RootProps {
  icon?: React.ReactNode
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>
  rootRef?: React.Ref<HTMLLabelElement>
}

export const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(
  function Switch(props, ref) {
    const { icon, children, inputProps, rootRef, ...rest } = props
    return (
      <ChakraSwitch.Root ref={rootRef} {...rest} border={'1px solid lightgray'} borderRadius={'4px'} p={2} >
        <ChakraSwitch.HiddenInput ref={ref} {...inputProps}  />
        <ChakraSwitch.Control bg={rest.checked ? 'green.400': 'black'}>
          {icon || <ChakraSwitch.Thumb bg={'white'} />}
        </ChakraSwitch.Control>
        {children != null && (
          <ChakraSwitch.Label>{children}</ChakraSwitch.Label>
        )}
      </ChakraSwitch.Root>
    )
  },
)
