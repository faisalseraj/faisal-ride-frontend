import { defineRecipe } from "@chakra-ui/react";

export const buttonRecipe = defineRecipe({
    base: {
      fontWeight: '600',
      borderRadius: 'xl',
      transition: 'all 0.2s ease',
      _focusVisible: {
        boxShadow: 'outline',
      },
    },
    variants: {
      variant: {
        solid: {
          bg: 'colorPalette.500',
          color: 'white',
          _hover: {
            bg: 'colorPalette.600',
            _disabled: {
              bg: 'colorPalette.500',
              opacity: 0.4,
            },
          },
          _active: {
            bg: 'colorPalette.700',
          },
          _dark: {
            bg: 'colorPalette.400',
            color: 'white',
            _hover: {
              bg: 'colorPalette.300',
            },
            _active: {
              bg: 'colorPalette.500',
            },
          },
        },
        outline: {
          border: '2px solid',
          borderColor: 'colorPalette.500',
          color: 'colorPalette.500',
          bg: 'transparent',
          _hover: {
            bg: 'colorPalette.50',
            borderColor: 'colorPalette.600',
            color: 'colorPalette.600',
            _disabled: {
              borderColor: 'colorPalette.500',
              opacity: 0.4,
            },
          },
          _active: {
            bg: 'colorPalette.100',
            borderColor: 'colorPalette.700',
          },
          _dark: {
            borderColor: 'colorPalette.400',
            color: 'colorPalette.400',
            _hover: {
              bg: 'colorPalette.900',
              borderColor: 'colorPalette.300',
              color: 'colorPalette.300',
            },
            _active: {
              bg: 'colorPalette.800',
              borderColor: 'colorPalette.500',
            },
          },
        },
        ghost: {
          color: 'colorPalette.500',
          bg: 'transparent',
          _hover: {
            bg: 'colorPalette.50',
            color: 'colorPalette.600',
            _disabled: {
              opacity: 0.4,
            },
          },
          _active: {
            bg: 'colorPalette.100',
            color: 'colorPalette.700',
          },
          _dark: {
            color: 'colorPalette.400',
            _hover: {
              bg: 'colorPalette.900',
              color: 'colorPalette.300',
            },
            _active: {
              bg: 'colorPalette.800',
              color: 'colorPalette.500',
            },
          },
        },
        link: {
          color: 'colorPalette.500',
          textDecoration: 'underline',
          _hover: {
            color: 'colorPalette.600',
            textDecoration: 'none',
            _disabled: {
              opacity: 0.4,
            },
          },
          _active: {
            color: 'colorPalette.700',
          },
          _dark: {
            color: 'colorPalette.400',
            _hover: {
              color: 'colorPalette.300',
            },
            _active: {
              color: 'colorPalette.500',
            },
          },
        },
      },
    },
    defaultVariants: {
      colorPalette: 'teal',
    },
  })