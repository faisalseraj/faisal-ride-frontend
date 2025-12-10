import { useColorModeValue } from '@/components/ui/color-mode';

// Theme-aware color utilities
export const useThemeColors = () => {
  return {
    // Background colors
    bg: {
      primary: useColorModeValue('white', 'gray.800'),
      secondary: useColorModeValue('gray.50', 'gray.900'),
      muted: useColorModeValue('gray.100', 'gray.700'),
      subtle: useColorModeValue('gray.200', 'gray.600'),
    },
    
    // Text colors
    text: {
      primary: useColorModeValue('gray.900', 'gray.100'),
      secondary: useColorModeValue('gray.700', 'gray.300'),
      muted: useColorModeValue('gray.500', 'gray.400'),
      disabled: useColorModeValue('gray.400', 'gray.600'),
    },
    
    // Border colors
    border: {
      primary: useColorModeValue('gray.200', 'gray.700'),
      secondary: useColorModeValue('gray.300', 'gray.600'),
      subtle: useColorModeValue('gray.100', 'gray.800'),
    },
    
    // Status colors
    status: {
      success: useColorModeValue('success.600', 'success.400'),
      warning: useColorModeValue('warning.600', 'warning.400'),
      error: useColorModeValue('error.600', 'error.400'),
      info: useColorModeValue('info.600', 'info.400'),
    },
    
    // Interactive colors
    interactive: {
      primary: useColorModeValue('primary.500', 'primary.400'),
      primaryHover: useColorModeValue('primary.600', 'primary.300'),
      primaryActive: useColorModeValue('primary.700', 'primary.200'),
      secondary: useColorModeValue('gray.100', 'gray.700'),
      secondaryHover: useColorModeValue('gray.200', 'gray.600'),
      secondaryActive: useColorModeValue('gray.300', 'gray.500'),
    },
  };
};

// Common dashboard colors for consistent theming
export const useDashboardColors = () => {
  return {
    // Text colors
    primaryText: useColorModeValue('gray.900', 'gray.100'),
    secondaryText: useColorModeValue('gray.700', 'gray.300'),
    mutedText: useColorModeValue('gray.500', 'gray.400'),
    disabledText: useColorModeValue('gray.400', 'gray.600'),
    
    // Background colors
    cardBg: useColorModeValue('white', 'gray.800'),
    hoverBg: useColorModeValue('gray.50', 'gray.800'),
    mutedBg: useColorModeValue('gray.100', 'gray.700'),
    
    // Border colors
    border: useColorModeValue('gray.200', 'gray.700'),
    borderSecondary: useColorModeValue('gray.300', 'gray.600'),
    
    // Chart colors
    chartGrid: useColorModeValue('gray.200', 'gray.600'),
    chartLegend: useColorModeValue('gray.600', 'gray.400'),
  };
};

// Common theme patterns
export const useThemePatterns = () => {
  const colors = useThemeColors();
  
  return {
    // Card patterns
    card: {
      default: {
        bg: colors.bg.primary,
        border: colors.border.primary,
        shadow: 'sm',
      },
      elevated: {
        bg: colors.bg.primary,
        border: colors.border.primary,
        shadow: 'md',
      },
      subtle: {
        bg: colors.bg.muted,
        border: 'transparent',
        shadow: 'none',
      },
    },
    
    // Button patterns
    button: {
      primary: {
        bg: colors.interactive.primary,
        color: 'white',
        _hover: { bg: colors.interactive.primaryHover },
        _active: { bg: colors.interactive.primaryActive },
      },
      secondary: {
        bg: colors.interactive.secondary,
        color: colors.text.primary,
        _hover: { bg: colors.interactive.secondaryHover },
        _active: { bg: colors.interactive.secondaryActive },
      },
      ghost: {
        bg: 'transparent',
        color: colors.text.secondary,
        _hover: { bg: colors.interactive.secondary },
        _active: { bg: colors.interactive.secondaryHover },
      },
    },
    
    // Input patterns
    input: {
      default: {
        bg: colors.bg.primary,
        borderColor: colors.border.primary,
        color: colors.text.primary,
        _focus: {
          borderColor: colors.interactive.primary,
          boxShadow: `0 0 0 1px ${colors.interactive.primary}`,
        },
        _placeholder: {
          color: colors.text.muted,
        },
      },
    },
  };
};

// Theme-aware component variants
export const getThemeVariants = () => {
  const colors = useThemeColors();
  
  return {
    // Text variants
    textVariants: {
      heading: {
        color: colors.text.primary,
        fontWeight: 'semibold',
      },
      body: {
        color: colors.text.primary,
        fontWeight: 'normal',
      },
      caption: {
        color: colors.text.secondary,
        fontSize: 'sm',
      },
      muted: {
        color: colors.text.muted,
        fontSize: 'sm',
      },
      disabled: {
        color: colors.text.disabled,
        fontSize: 'sm',
      },
    },
    
    // Card variants
    cardVariants: {
      default: {
        bg: colors.bg.primary,
        border: `1px solid ${colors.border.primary}`,
        borderRadius: 'lg',
        shadow: 'sm',
      },
      elevated: {
        bg: colors.bg.primary,
        border: `1px solid ${colors.border.primary}`,
        borderRadius: 'lg',
        shadow: 'md',
      },
      flat: {
        bg: colors.bg.muted,
        border: 'none',
        borderRadius: 'lg',
        shadow: 'none',
      },
    },
  };
};

// Animation utilities
export const useThemeAnimations = () => {
  return {
    fadeIn: {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      transition: { duration: 0.2, ease: 'easeInOut' },
    },
    slideIn: {
      initial: { opacity: 0, y: -10 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.3, ease: 'easeOut' },
    },
    scaleIn: {
      initial: { opacity: 0, scale: 0.95 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: 0.2, ease: 'easeOut' },
    },
  };
};
