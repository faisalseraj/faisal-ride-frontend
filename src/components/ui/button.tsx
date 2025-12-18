'use client';

import { Button as ChakraButton, ButtonProps as ChakraButtonProps } from '@chakra-ui/react';
import { useColorModeValue } from '@/components/ui/color-mode';
import { ReactNode } from 'react';

export interface CustomButtonProps extends Omit<ChakraButtonProps, 'colorPalette' | 'colorScheme' | 'variant'> {
  colorPalette?: 'teal' | 'green' | 'red' | 'blue' | 'purple' | 'orange' | 'gray' | 'yellow' | 'pink' | 'cyan';
  colorScheme?: 'teal' | 'green' | 'red' | 'blue' | 'purple' | 'orange' | 'gray' | 'yellow' | 'pink' | 'cyan';
  variant?: 'solid' | 'outline' | 'ghost' | 'link';
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

// Color palette mappings for theme-aware colors
const colorPaletteMap = {
  teal: {
    solid: {
      bg: { light: 'teal.500', dark: 'teal.600' },
      color: { light: 'white', dark: 'white' },
      hoverBg: { light: 'teal.600', dark: 'teal.500' },
      activeBg: { light: 'teal.700', dark: 'teal.400' },
    },
    outline: {
      bg: { light: 'transparent', dark: 'transparent' },
      color: { light: 'teal.600', dark: 'teal.400' },
      border: { light: 'teal.300', dark: 'teal.600' },
      hoverBg: { light: 'teal.50', dark: 'teal.900/30' },
      hoverBorder: { light: 'teal.400', dark: 'teal.500' },
      activeBg: { light: 'teal.100', dark: 'teal.800/40' },
    },
    ghost: {
      bg: { light: 'transparent', dark: 'transparent' },
      color: { light: 'teal.600', dark: 'teal.400' },
      hoverBg: { light: 'teal.50', dark: 'teal.900/30' },
      activeBg: { light: 'teal.100', dark: 'teal.800/40' },
    },
  },
  green: {
    solid: {
      bg: { light: 'green.500', dark: 'green.600' },
      color: { light: 'white', dark: 'white' },
      hoverBg: { light: 'green.600', dark: 'green.500' },
      activeBg: { light: 'green.700', dark: 'green.400' },
    },
    outline: {
      bg: { light: 'transparent', dark: 'transparent' },
      color: { light: 'green.600', dark: 'green.400' },
      border: { light: 'green.300', dark: 'green.600' },
      hoverBg: { light: 'green.50', dark: 'green.900/30' },
      hoverBorder: { light: 'green.400', dark: 'green.500' },
      activeBg: { light: 'green.100', dark: 'green.800/40' },
    },
    ghost: {
      bg: { light: 'transparent', dark: 'transparent' },
      color: { light: 'green.600', dark: 'green.400' },
      hoverBg: { light: 'green.50', dark: 'green.900/30' },
      activeBg: { light: 'green.100', dark: 'green.800/40' },
    },
  },
  red: {
    solid: {
      bg: { light: 'red.500', dark: 'red.600' },
      color: { light: 'white', dark: 'white' },
      hoverBg: { light: 'red.600', dark: 'red.500' },
      activeBg: { light: 'red.700', dark: 'red.400' },
    },
    outline: {
      bg: { light: 'transparent', dark: 'transparent' },
      color: { light: 'red.600', dark: 'red.400' },
      border: { light: 'red.300', dark: 'red.600' },
      hoverBg: { light: 'red.50', dark: 'red.900/30' },
      hoverBorder: { light: 'red.400', dark: 'red.500' },
      activeBg: { light: 'red.100', dark: 'red.800/40' },
    },
    ghost: {
      bg: { light: 'transparent', dark: 'transparent' },
      color: { light: 'red.600', dark: 'red.400' },
      hoverBg: { light: 'red.50', dark: 'red.900/30' },
      activeBg: { light: 'red.100', dark: 'red.800/40' },
    },
  },
  blue: {
    solid: {
      bg: { light: 'blue.500', dark: 'blue.600' },
      color: { light: 'white', dark: 'white' },
      hoverBg: { light: 'blue.600', dark: 'blue.500' },
      activeBg: { light: 'blue.700', dark: 'blue.400' },
    },
    outline: {
      bg: { light: 'transparent', dark: 'transparent' },
      color: { light: 'blue.600', dark: 'blue.400' },
      border: { light: 'blue.300', dark: 'blue.600' },
      hoverBg: { light: 'blue.50', dark: 'blue.900/30' },
      hoverBorder: { light: 'blue.400', dark: 'blue.500' },
      activeBg: { light: 'blue.100', dark: 'blue.800/40' },
    },
    ghost: {
      bg: { light: 'transparent', dark: 'transparent' },
      color: { light: 'blue.600', dark: 'blue.400' },
      hoverBg: { light: 'blue.50', dark: 'blue.900/30' },
      activeBg: { light: 'blue.100', dark: 'blue.800/40' },
    },
  },
  purple: {
    solid: {
      bg: { light: 'purple.500', dark: 'purple.600' },
      color: { light: 'white', dark: 'white' },
      hoverBg: { light: 'purple.600', dark: 'purple.500' },
      activeBg: { light: 'purple.700', dark: 'purple.400' },
    },
    outline: {
      bg: { light: 'transparent', dark: 'transparent' },
      color: { light: 'purple.600', dark: 'purple.400' },
      border: { light: 'purple.300', dark: 'purple.600' },
      hoverBg: { light: 'purple.50', dark: 'purple.900/30' },
      hoverBorder: { light: 'purple.400', dark: 'purple.500' },
      activeBg: { light: 'purple.100', dark: 'purple.800/40' },
    },
    ghost: {
      bg: { light: 'transparent', dark: 'transparent' },
      color: { light: 'purple.600', dark: 'purple.400' },
      hoverBg: { light: 'purple.50', dark: 'purple.900/30' },
      activeBg: { light: 'purple.100', dark: 'purple.800/40' },
    },
  },
  orange: {
    solid: {
      bg: { light: 'orange.500', dark: 'orange.600' },
      color: { light: 'white', dark: 'white' },
      hoverBg: { light: 'orange.600', dark: 'orange.500' },
      activeBg: { light: 'orange.700', dark: 'orange.400' },
    },
    outline: {
      bg: { light: 'transparent', dark: 'transparent' },
      color: { light: 'orange.600', dark: 'orange.400' },
      border: { light: 'orange.300', dark: 'orange.600' },
      hoverBg: { light: 'orange.50', dark: 'orange.900/30' },
      hoverBorder: { light: 'orange.400', dark: 'orange.500' },
      activeBg: { light: 'orange.100', dark: 'orange.800/40' },
    },
    ghost: {
      bg: { light: 'transparent', dark: 'transparent' },
      color: { light: 'orange.600', dark: 'orange.400' },
      hoverBg: { light: 'orange.50', dark: 'orange.900/30' },
      activeBg: { light: 'orange.100', dark: 'orange.800/40' },
    },
  },
  gray: {
    solid: {
      bg: { light: 'gray.500', dark: 'gray.600' },
      color: { light: 'white', dark: 'white' },
      hoverBg: { light: 'gray.600', dark: 'gray.500' },
      activeBg: { light: 'gray.700', dark: 'gray.400' },
    },
    outline: {
      bg: { light: 'transparent', dark: 'transparent' },
      color: { light: 'gray.600', dark: 'gray.400' },
      border: { light: 'gray.300', dark: 'gray.600' },
      hoverBg: { light: 'gray.50', dark: 'gray.900/30' },
      hoverBorder: { light: 'gray.400', dark: 'gray.500' },
      activeBg: { light: 'gray.100', dark: 'gray.800/40' },
    },
    ghost: {
      bg: { light: 'transparent', dark: 'transparent' },
      color: { light: 'gray.600', dark: 'gray.400' },
      hoverBg: { light: 'gray.50', dark: 'gray.900/30' },
      activeBg: { light: 'gray.100', dark: 'gray.800/40' },
    },
  },
  yellow: {
    solid: {
      bg: { light: 'yellow.500', dark: 'yellow.600' },
      color: { light: 'white', dark: 'white' },
      hoverBg: { light: 'yellow.600', dark: 'yellow.500' },
      activeBg: { light: 'yellow.700', dark: 'yellow.400' },
    },
    outline: {
      bg: { light: 'transparent', dark: 'transparent' },
      color: { light: 'yellow.600', dark: 'yellow.400' },
      border: { light: 'yellow.300', dark: 'yellow.600' },
      hoverBg: { light: 'yellow.50', dark: 'yellow.900/30' },
      hoverBorder: { light: 'yellow.400', dark: 'yellow.500' },
      activeBg: { light: 'yellow.100', dark: 'yellow.800/40' },
    },
    ghost: {
      bg: { light: 'transparent', dark: 'transparent' },
      color: { light: 'yellow.600', dark: 'yellow.400' },
      hoverBg: { light: 'yellow.50', dark: 'yellow.900/30' },
      activeBg: { light: 'yellow.100', dark: 'yellow.800/40' },
    },
  },
  pink: {
    solid: {
      bg: { light: 'pink.500', dark: 'pink.600' },
      color: { light: 'white', dark: 'white' },
      hoverBg: { light: 'pink.600', dark: 'pink.500' },
      activeBg: { light: 'pink.700', dark: 'pink.400' },
    },
    outline: {
      bg: { light: 'transparent', dark: 'transparent' },
      color: { light: 'pink.600', dark: 'pink.400' },
      border: { light: 'pink.300', dark: 'pink.600' },
      hoverBg: { light: 'pink.50', dark: 'pink.900/30' },
      hoverBorder: { light: 'pink.400', dark: 'pink.500' },
      activeBg: { light: 'pink.100', dark: 'pink.800/40' },
    },
    ghost: {
      bg: { light: 'transparent', dark: 'transparent' },
      color: { light: 'pink.600', dark: 'pink.400' },
      hoverBg: { light: 'pink.50', dark: 'pink.900/30' },
      activeBg: { light: 'pink.100', dark: 'pink.800/40' },
    },
  },
  cyan: {
    solid: {
      bg: { light: 'cyan.500', dark: 'cyan.600' },
      color: { light: 'white', dark: 'white' },
      hoverBg: { light: 'cyan.600', dark: 'cyan.500' },
      activeBg: { light: 'cyan.700', dark: 'cyan.400' },
    },
    outline: {
      bg: { light: 'transparent', dark: 'transparent' },
      color: { light: 'cyan.600', dark: 'cyan.400' },
      border: { light: 'cyan.300', dark: 'cyan.600' },
      hoverBg: { light: 'cyan.50', dark: 'cyan.900/30' },
      hoverBorder: { light: 'cyan.400', dark: 'cyan.500' },
      activeBg: { light: 'cyan.100', dark: 'cyan.800/40' },
    },
    ghost: {
      bg: { light: 'transparent', dark: 'transparent' },
      color: { light: 'cyan.600', dark: 'cyan.400' },
      hoverBg: { light: 'cyan.50', dark: 'cyan.900/30' },
      activeBg: { light: 'cyan.100', dark: 'cyan.800/40' },
    },
  },
};

export const Button = ({
  colorPalette,
  colorScheme,
  variant = 'solid',
  leftIcon,
  rightIcon,
  children,
  _hover,
  _active,
  ...props
}: CustomButtonProps) => {
  // Use colorPalette or colorScheme (they're aliases)
  const palette = colorPalette || colorScheme || 'teal';
  const buttonVariant = variant || 'solid';

  // Get color styles for the palette and variant
  const paletteMap = colorPaletteMap[palette] || colorPaletteMap.teal;
  
  // Pre-compute all color mode values BEFORE conditional logic
  // This ensures hooks are always called in the same order
  const outlineBg = useColorModeValue(paletteMap.outline.bg.light, paletteMap.outline.bg.dark);
  const outlineColor = useColorModeValue(paletteMap.outline.color.light, paletteMap.outline.color.dark);
  const outlineHoverBg = useColorModeValue(paletteMap.outline.hoverBg.light, paletteMap.outline.hoverBg.dark);
  const outlineActiveBg = useColorModeValue(paletteMap.outline.activeBg.light, paletteMap.outline.activeBg.dark);
  const outlineBorder = useColorModeValue(paletteMap.outline.border.light, paletteMap.outline.border.dark);
  const outlineHoverBorder = useColorModeValue(paletteMap.outline.hoverBorder.light, paletteMap.outline.hoverBorder.dark);
  
  const ghostBg = useColorModeValue(paletteMap.ghost.bg.light, paletteMap.ghost.bg.dark);
  const ghostColor = useColorModeValue(paletteMap.ghost.color.light, paletteMap.ghost.color.dark);
  const ghostHoverBg = useColorModeValue(paletteMap.ghost.hoverBg.light, paletteMap.ghost.hoverBg.dark);
  const ghostActiveBg = useColorModeValue(paletteMap.ghost.activeBg.light, paletteMap.ghost.activeBg.dark);
  
  const solidBg = useColorModeValue(paletteMap.solid.bg.light, paletteMap.solid.bg.dark);
  const solidColor = useColorModeValue(paletteMap.solid.color.light, paletteMap.solid.color.dark);
  const solidHoverBg = useColorModeValue(paletteMap.solid.hoverBg.light, paletteMap.solid.hoverBg.dark);
  const solidActiveBg = useColorModeValue(paletteMap.solid.activeBg.light, paletteMap.solid.activeBg.dark);
  
  // Shadow colors for all variants
  const shadowColors: Record<string, { light: string; dark: string }> = {
    teal: { light: 'rgba(20, 184, 166, 0.25)', dark: 'rgba(20, 184, 166, 0.4)' },
    green: { light: 'rgba(34, 197, 94, 0.25)', dark: 'rgba(34, 197, 94, 0.4)' },
    red: { light: 'rgba(239, 68, 68, 0.25)', dark: 'rgba(239, 68, 68, 0.4)' },
    blue: { light: 'rgba(59, 130, 246, 0.25)', dark: 'rgba(59, 130, 246, 0.4)' },
    purple: { light: 'rgba(168, 85, 247, 0.25)', dark: 'rgba(168, 85, 247, 0.4)' },
    orange: { light: 'rgba(249, 115, 22, 0.25)', dark: 'rgba(249, 115, 22, 0.4)' },
  };
  const outlineShadowColors: Record<string, { light: string; dark: string }> = {
    teal: { light: 'rgba(20, 184, 166, 0.1)', dark: 'rgba(20, 184, 166, 0.2)' },
    green: { light: 'rgba(34, 197, 94, 0.1)', dark: 'rgba(34, 197, 94, 0.2)' },
    red: { light: 'rgba(239, 68, 68, 0.1)', dark: 'rgba(239, 68, 68, 0.2)' },
    blue: { light: 'rgba(59, 130, 246, 0.1)', dark: 'rgba(59, 130, 246, 0.2)' },
    purple: { light: 'rgba(168, 85, 247, 0.1)', dark: 'rgba(168, 85, 247, 0.2)' },
    orange: { light: 'rgba(249, 115, 22, 0.1)', dark: 'rgba(249, 115, 22, 0.2)' },
  };
  const shadowColor = shadowColors[palette] || shadowColors.teal;
  const outlineShadowColor = outlineShadowColors[palette] || outlineShadowColors.teal;
  
  const solidBoxShadow = useColorModeValue(
    `0 4px 12px ${shadowColor.light}`,
    `0 4px 12px ${shadowColor.dark}`
  );
  const solidHoverBoxShadow = useColorModeValue(
    `0 8px 20px ${shadowColor.light}`,
    `0 8px 20px ${shadowColor.dark}`
  );
  const outlineBoxShadow = useColorModeValue(
    `0 2px 8px ${outlineShadowColor.light}`,
    `0 2px 8px ${outlineShadowColor.dark}`
  );
  const outlineHoverBoxShadow = useColorModeValue(
    `0 4px 12px ${outlineShadowColor.light}`,
    `0 4px 12px ${outlineShadowColor.dark}`
  );
  
  // Base styles - will be overridden by variant-specific logic
  let baseStyles: any = {
    fontWeight: props.fontWeight || '600',
    borderRadius: props.borderRadius || 'xl',
    transition: 'all 0.2s ease',
    px:  props.px || 8,
  };

  // Variant-specific styles (now using pre-computed values)
  if (buttonVariant === 'outline') {
    baseStyles = {
      ...baseStyles,
      bg: outlineBg,
      color: outlineColor,
      borderWidth: '1px',
      borderColor: outlineBorder,
      boxShadow: outlineBoxShadow,
      _hover: {
        bg: outlineHoverBg,
        borderColor: outlineHoverBorder,
        borderWidth: '2px',
        transform: 'translateY(-2px)',
        boxShadow: outlineHoverBoxShadow,
        ..._hover,
      },
      _active: {
        bg: outlineActiveBg,
        transform: 'translateY(0)',
        ..._active,
      },
    };
  } else if (buttonVariant === 'ghost') {
    baseStyles = {
      ...baseStyles,
      bg: ghostBg,
      color: ghostColor,
      borderWidth: '0',
      _hover: {
        bg: ghostHoverBg,
        transform: 'translateY(-2px)',
        ..._hover,
      },
      _active: {
        bg: ghostActiveBg,
        transform: 'translateY(0)',
        ..._active,
      },
    };
  } else if (buttonVariant === 'link') {
    baseStyles = {
      ...baseStyles,
      bg: 'transparent',
      color: solidColor,
      borderWidth: '0',
      textDecoration: 'underline',
      _hover: {
        textDecoration: 'none',
        transform: 'none',
        ..._hover,
      },
      _active: {
        transform: 'none',
        ..._active,
      },
    };
  } else {
    // solid variant
    baseStyles = {
      ...baseStyles,
      bg: solidBg,
      color: solidColor,
      boxShadow: solidBoxShadow,
      _hover: {
        bg: solidHoverBg,
        transform: 'translateY(-2px)',
        boxShadow: solidHoverBoxShadow,
        ..._hover,
      },
      _active: {
        bg: solidActiveBg,
        transform: 'translateY(0)',
        ..._active,
      },
    };
  }

  return (
    <ChakraButton {...baseStyles} {...props}>
      {leftIcon && <span style={{ marginRight: '8px', display: 'inline-flex', alignItems: 'center' }}>{leftIcon}</span>}
      {children}
      {rightIcon && <span style={{ marginLeft: '8px', display: 'inline-flex', alignItems: 'center' }}>{rightIcon}</span>}
    </ChakraButton>
  );
};

export default Button;
