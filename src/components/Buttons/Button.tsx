import './Gradient/style.css';
import './BorderAnimation/style.css';
import './3DClick/style.css';
import './FloatingShadow/style.css';
import './NeonGlow/style.css';
import './Morphing/style.css';
import './ButtonGray/style.css';
import './ButtonLink/style.css';

import { Box, Button, ButtonProps } from '@chakra-ui/react';

import { BeatLoader } from 'react-spinners';
import React from 'react';
import { useColorModeValue } from '@/components/ui/color-mode';

const ButtonComponent: React.FC<
  ButtonProps & {
    prefetch?: boolean;
    href?: string;
    isLoading?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    variant?: 'primary' | 'secondary' | 'outline' | 'solid';
    className?:
      | 'neon-btn'
      | 'morph-btn'
      | 'gradient-btn'
      | 'border-animate-btn'
      | 'btn-3d'
      | 'floating-btn'
      | 'btn-gray'
      | 'btn-link';
  }
> = ({ children, leftIcon, rightIcon, variant = 'primary', className = 'gradient-btn', onClick, isLoading, ...rest }) => {
  // Theme-aware colors
  const spinnerColor = useColorModeValue(
    className === 'btn-link' ? 'gray.900' : 'white',
    className === 'btn-link' ? 'gray.100' : 'white'
  );

  // Primary (purple gradient) or Secondary (green gradient) styles
  const getVariantStyles = () => {
    if (variant === 'secondary' || variant === 'outline' || variant === 'solid') {
      return {
        bg: useColorModeValue(
          'linear-gradient(135deg, #48bb78 0%, #38a169 100%)',
          'linear-gradient(135deg, #2d5016 0%, #22543d 100%)'
        ),
        hoverBg: useColorModeValue(
          'linear-gradient(135deg, #38a169 0%, #48bb78 100%)',
          'linear-gradient(135deg, #22543d 0%, #2d5016 100%)'
        ),
        shadow: useColorModeValue('0 4px 15px rgba(72, 187, 120, 0.4)', '0 4px 15px rgba(45, 80, 22, 0.4)'),
        hoverShadow: useColorModeValue('0 15px 35px rgba(72, 187, 120, 0.6)', '0 15px 35px rgba(45, 80, 22, 0.6)'),
        activeShadow: useColorModeValue('0 8px 20px rgba(72, 187, 120, 0.5)', '0 8px 20px rgba(45, 80, 22, 0.5)'),
      };
    }
    // Primary (default - purple gradient)
    return {
      bg: useColorModeValue('linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 'gray.800'),
      hoverBg: useColorModeValue('linear-gradient(135deg, #764ba2 0%, #667eea 100%)', 'gray.700'),
      shadow: useColorModeValue('0 4px 15px rgba(102, 126, 234, 0.4)', '0 4px 15px rgba(0, 0, 0, 0.3)'),
      hoverShadow: useColorModeValue('0 15px 35px rgba(102, 126, 234, 0.6)', '0 15px 35px rgba(0, 0, 0, 0.4)'),
      activeShadow: useColorModeValue('0 8px 20px rgba(102, 126, 234, 0.5)', '0 8px 20px rgba(0, 0, 0, 0.3)'),
    };
  };

  const variantStyles = getVariantStyles();
  const buttonBg = variantStyles.bg;
  const buttonColor = useColorModeValue('white', 'gray.100');
  const buttonBorder = useColorModeValue('transparent', 'gray.600');
  const buttonHoverBg = variantStyles.hoverBg;

  // Get theme-aware button styles
  const getButtonStyles = () => {
    const baseStyles = {
      bg: buttonBg,
      color: buttonColor,
      border: `1px solid ${buttonBorder}`,
      borderRadius: '12px',
      fontWeight: '600',
      letterSpacing: '0.3px',
      boxShadow: variantStyles.shadow,
      transformOrigin: 'center center',
      willChange: 'transform, box-shadow',
      _hover: {
        bg: buttonHoverBg,
        transform: 'translateY(-2px) scale(1.01)',
        boxShadow: variantStyles.hoverShadow,
      },
      _active: {
        transform: 'translateY(0px) scale(0.99)',
        boxShadow: variantStyles.activeShadow,
      },
      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
    };

    // Apply specific styles based on className
    switch (className) {
      case 'btn-link':
        return {
          ...baseStyles,
          bg: 'transparent',
          border: 'none',
          textDecoration: 'underline',
          boxShadow: 'none',
          _hover: {
            bg: 'transparent',
            textDecoration: 'none',
            color: useColorModeValue('blue.600', 'blue.400'),
            transform: 'translateY(-1px)',
            boxShadow: 'none',
          },
        };
      case 'btn-gray':
        return {
          ...baseStyles,
          bg: useColorModeValue(
            'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
            'linear-gradient(135deg, #4a5568 0%, #2d3748 100%)'
          ),
          color: useColorModeValue('#2d3748', '#e2e8f0'),
          border: useColorModeValue('2px solid #cbd5e0', '2px solid #4a5568'),
          boxShadow: useColorModeValue('0 4px 12px rgba(0, 0, 0, 0.1)', '0 4px 12px rgba(0, 0, 0, 0.3)'),
          transformOrigin: 'center center',
          willChange: 'transform, box-shadow',
          _hover: {
            bg: useColorModeValue(
              'linear-gradient(135deg, #e2e8f0 0%, #cbd5e0 100%)',
              'linear-gradient(135deg, #2d3748 0%, #4a5568 100%)'
            ),
            borderColor: useColorModeValue('#a0aec0', '#718096'),
            boxShadow: useColorModeValue('0 8px 25px rgba(0, 0, 0, 0.15)', '0 8px 25px rgba(0, 0, 0, 0.4)'),
            color: useColorModeValue('#1a202c', '#f7fafc'),
            transform: 'translateY(-2px) scale(1.01)',
          },
        };
      default:
        return baseStyles;
    }
  };

  // Determine the final className based on variant and className prop
  const finalClassName =
    className === 'gradient-btn'
      ? variant === 'secondary'
        ? 'gradient-btn gradient-btn-secondary'
        : 'gradient-btn gradient-btn-primary'
      : className;

  return (
    <Button
      {...rest}
      loading={isLoading || rest.loading}
      className={finalClassName}
      onClick={onClick}
      spinner={<BeatLoader size={8} color={spinnerColor} />}
      {...getButtonStyles()}
    >
      {leftIcon && leftIcon}
      {children}
      {rightIcon && rightIcon}
    </Button>
  );
};

export default ButtonComponent;
