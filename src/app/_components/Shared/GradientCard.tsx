'use client';

import { Box, BoxProps } from '@chakra-ui/react';
import { ReactNode } from 'react';
import { useColorModeValue } from '@/components/ui/color-mode';

interface GradientCardProps extends Omit<BoxProps, 'bg'> {
  children: ReactNode;
  gradient?: 'teal' | 'purple' | 'blue' | 'green' | 'orange' | 'pink';
  variant?: 'solid' | 'subtle' | 'glow';
  hoverable?: boolean;
}

const gradientMap = {
  teal: {
    solid: {
      light: 'linear-gradient(135deg, #14b8a6 0%, #06b6d4 50%, #3b82f6 100%)',
      dark: 'linear-gradient(135deg, #0d9488 0%, #0891b2 50%, #2563eb 100%)',
    },
    subtle: {
      light: 'linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 50%, #cffafe 100%)',
      dark: 'linear-gradient(135deg, #1e293b 0%, #0f172a 50%, #1e293b 100%)',
    },
    glow: {
      light: 'linear-gradient(135deg, rgba(20, 184, 166, 0.1) 0%, rgba(6, 182, 212, 0.1) 50%, rgba(59, 130, 246, 0.1) 100%)',
      dark: 'linear-gradient(135deg, rgba(20, 184, 166, 0.15) 0%, rgba(6, 182, 212, 0.15) 50%, rgba(59, 130, 246, 0.15) 100%)',
    },
  },
  purple: {
    solid: {
      light: 'linear-gradient(135deg, #a855f7 0%, #ec4899 50%, #f43f5e 100%)',
      dark: 'linear-gradient(135deg, #9333ea 0%, #db2777 50%, #e11d48 100%)',
    },
    subtle: {
      light: 'linear-gradient(135deg, #faf5ff 0%, #fce7f3 50%, #fff1f2 100%)',
      dark: 'linear-gradient(135deg, #1e293b 0%, #0f172a 50%, #1e293b 100%)',
    },
    glow: {
      light: 'linear-gradient(135deg, rgba(168, 85, 247, 0.1) 0%, rgba(236, 72, 153, 0.1) 50%, rgba(244, 63, 94, 0.1) 100%)',
      dark: 'linear-gradient(135deg, rgba(168, 85, 247, 0.15) 0%, rgba(236, 72, 153, 0.15) 50%, rgba(244, 63, 94, 0.15) 100%)',
    },
  },
  blue: {
    solid: {
      light: 'linear-gradient(135deg, #3b82f6 0%, #06b6d4 50%, #14b8a6 100%)',
      dark: 'linear-gradient(135deg, #2563eb 0%, #0891b2 50%, #0d9488 100%)',
    },
    subtle: {
      light: 'linear-gradient(135deg, #eff6ff 0%, #cffafe 50%, #ccfbf1 100%)',
      dark: 'linear-gradient(135deg, #1e3a8a 0%, #164e63 50%, #134e4a 100%)',
    },
    glow: {
      light: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(6, 182, 212, 0.1) 50%, rgba(20, 184, 166, 0.1) 100%)',
      dark: 'linear-gradient(135deg, rgba(59, 130, 246, 0.15) 0%, rgba(6, 182, 212, 0.15) 50%, rgba(20, 184, 166, 0.15) 100%)',
    },
  },
  green: {
    solid: {
      light: 'linear-gradient(135deg, #22c55e 0%, #10b981 50%, #14b8a6 100%)',
      dark: 'linear-gradient(135deg, #16a34a 0%, #059669 50%, #0d9488 100%)',
    },
    subtle: {
      light: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #ccfbf1 100%)',
      dark: 'linear-gradient(135deg, #14532d 0%, #064e3b 50%, #134e4a 100%)',
    },
    glow: {
      light: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(16, 185, 129, 0.1) 50%, rgba(20, 184, 166, 0.1) 100%)',
      dark: 'linear-gradient(135deg, rgba(34, 197, 94, 0.15) 0%, rgba(16, 185, 129, 0.15) 50%, rgba(20, 184, 166, 0.15) 100%)',
    },
  },
  orange: {
    solid: {
      light: 'linear-gradient(135deg, #f97316 0%, #f59e0b 50%, #eab308 100%)',
      dark: 'linear-gradient(135deg, #ea580c 0%, #d97706 50%, #ca8a04 100%)',
    },
    subtle: {
      light: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 50%, #fef3c7 100%)',
      dark: 'linear-gradient(135deg, #7c2d12 0%, #78350f 50%, #713f12 100%)',
    },
    glow: {
      light: 'linear-gradient(135deg, rgba(249, 115, 22, 0.1) 0%, rgba(245, 158, 11, 0.1) 50%, rgba(234, 179, 8, 0.1) 100%)',
      dark: 'linear-gradient(135deg, rgba(249, 115, 22, 0.15) 0%, rgba(245, 158, 11, 0.15) 50%, rgba(234, 179, 8, 0.15) 100%)',
    },
  },
  pink: {
    solid: {
      light: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 50%, #ef4444 100%)',
      dark: 'linear-gradient(135deg, #db2777 0%, #e11d48 50%, #dc2626 100%)',
    },
    subtle: {
      light: 'linear-gradient(135deg, #fdf4ff 0%, #fce7f3 50%, #fff1f2 100%)',
      dark: 'linear-gradient(135deg, #1e293b 0%, #0f172a 50%, #1e293b 100%)',
    },
    glow: {
      light: 'linear-gradient(135deg, rgba(236, 72, 153, 0.1) 0%, rgba(244, 63, 94, 0.1) 50%, rgba(239, 68, 68, 0.1) 100%)',
      dark: 'linear-gradient(135deg, rgba(236, 72, 153, 0.15) 0%, rgba(244, 63, 94, 0.15) 50%, rgba(239, 68, 68, 0.15) 100%)',
    },
  },
};

const shadowMap = {
  teal: {
    solid: {
      light: '0 20px 40px rgba(20, 184, 166, 0.25), 0 0 0 1px rgba(20, 184, 166, 0.1)',
      dark: '0 20px 40px rgba(20, 184, 166, 0.4), 0 0 0 1px rgba(20, 184, 166, 0.2)',
    },
    subtle: {
      light: '0 8px 24px rgba(20, 184, 166, 0.08), 0 2px 8px rgba(20, 184, 166, 0.04)',
      dark: '0 8px 24px rgba(20, 184, 166, 0.2), 0 2px 8px rgba(20, 184, 166, 0.1)',
    },
    glow: {
      light: '0 0 20px rgba(20, 184, 166, 0.3), 0 8px 24px rgba(20, 184, 166, 0.15)',
      dark: '0 0 30px rgba(20, 184, 166, 0.5), 0 8px 24px rgba(20, 184, 166, 0.25)',
    },
  },
  purple: {
    solid: {
      light: '0 20px 40px rgba(168, 85, 247, 0.25), 0 0 0 1px rgba(168, 85, 247, 0.1)',
      dark: '0 20px 40px rgba(168, 85, 247, 0.4), 0 0 0 1px rgba(168, 85, 247, 0.2)',
    },
    subtle: {
      light: '0 8px 24px rgba(168, 85, 247, 0.08), 0 2px 8px rgba(168, 85, 247, 0.04)',
      dark: '0 8px 24px rgba(168, 85, 247, 0.2), 0 2px 8px rgba(168, 85, 247, 0.1)',
    },
    glow: {
      light: '0 0 20px rgba(168, 85, 247, 0.3), 0 8px 24px rgba(168, 85, 247, 0.15)',
      dark: '0 0 30px rgba(168, 85, 247, 0.5), 0 8px 24px rgba(168, 85, 247, 0.25)',
    },
  },
  blue: {
    solid: {
      light: '0 20px 40px rgba(59, 130, 246, 0.25), 0 0 0 1px rgba(59, 130, 246, 0.1)',
      dark: '0 20px 40px rgba(59, 130, 246, 0.4), 0 0 0 1px rgba(59, 130, 246, 0.2)',
    },
    subtle: {
      light: '0 8px 24px rgba(59, 130, 246, 0.08), 0 2px 8px rgba(59, 130, 246, 0.04)',
      dark: '0 8px 24px rgba(59, 130, 246, 0.2), 0 2px 8px rgba(59, 130, 246, 0.1)',
    },
    glow: {
      light: '0 0 20px rgba(59, 130, 246, 0.3), 0 8px 24px rgba(59, 130, 246, 0.15)',
      dark: '0 0 30px rgba(59, 130, 246, 0.5), 0 8px 24px rgba(59, 130, 246, 0.25)',
    },
  },
  green: {
    solid: {
      light: '0 20px 40px rgba(34, 197, 94, 0.25), 0 0 0 1px rgba(34, 197, 94, 0.1)',
      dark: '0 20px 40px rgba(34, 197, 94, 0.4), 0 0 0 1px rgba(34, 197, 94, 0.2)',
    },
    subtle: {
      light: '0 8px 24px rgba(34, 197, 94, 0.08), 0 2px 8px rgba(34, 197, 94, 0.04)',
      dark: '0 8px 24px rgba(34, 197, 94, 0.2), 0 2px 8px rgba(34, 197, 94, 0.1)',
    },
    glow: {
      light: '0 0 20px rgba(34, 197, 94, 0.3), 0 8px 24px rgba(34, 197, 94, 0.15)',
      dark: '0 0 30px rgba(34, 197, 94, 0.5), 0 8px 24px rgba(34, 197, 94, 0.25)',
    },
  },
  orange: {
    solid: {
      light: '0 20px 40px rgba(249, 115, 22, 0.25), 0 0 0 1px rgba(249, 115, 22, 0.1)',
      dark: '0 20px 40px rgba(249, 115, 22, 0.4), 0 0 0 1px rgba(249, 115, 22, 0.2)',
    },
    subtle: {
      light: '0 8px 24px rgba(249, 115, 22, 0.08), 0 2px 8px rgba(249, 115, 22, 0.04)',
      dark: '0 8px 24px rgba(249, 115, 22, 0.2), 0 2px 8px rgba(249, 115, 22, 0.1)',
    },
    glow: {
      light: '0 0 20px rgba(249, 115, 22, 0.3), 0 8px 24px rgba(249, 115, 22, 0.15)',
      dark: '0 0 30px rgba(249, 115, 22, 0.5), 0 8px 24px rgba(249, 115, 22, 0.25)',
    },
  },
  pink: {
    solid: {
      light: '0 20px 40px rgba(236, 72, 153, 0.25), 0 0 0 1px rgba(236, 72, 153, 0.1)',
      dark: '0 20px 40px rgba(236, 72, 153, 0.4), 0 0 0 1px rgba(236, 72, 153, 0.2)',
    },
    subtle: {
      light: '0 8px 24px rgba(236, 72, 153, 0.08), 0 2px 8px rgba(236, 72, 153, 0.04)',
      dark: '0 8px 24px rgba(236, 72, 153, 0.2), 0 2px 8px rgba(236, 72, 153, 0.1)',
    },
    glow: {
      light: '0 0 20px rgba(236, 72, 153, 0.3), 0 8px 24px rgba(236, 72, 153, 0.15)',
      dark: '0 0 30px rgba(236, 72, 153, 0.5), 0 8px 24px rgba(236, 72, 153, 0.25)',
    },
  },
};

const borderColorMap = {
  teal: {
    light: 'rgba(20, 184, 166, 0.2)',
    dark: 'rgba(20, 184, 166, 0.4)',
  },
  purple: {
    light: 'rgba(168, 85, 247, 0.2)',
    dark: 'rgba(168, 85, 247, 0.4)',
  },
  blue: {
    light: 'rgba(59, 130, 246, 0.2)',
    dark: 'rgba(59, 130, 246, 0.4)',
  },
  green: {
    light: 'rgba(34, 197, 94, 0.2)',
    dark: 'rgba(34, 197, 94, 0.4)',
  },
  orange: {
    light: 'rgba(249, 115, 22, 0.2)',
    dark: 'rgba(249, 115, 22, 0.4)',
  },
  pink: {
    light: 'rgba(236, 72, 153, 0.2)',
    dark: 'rgba(236, 72, 153, 0.4)',
  },
};

export const GradientCard = ({
  children,
  gradient = 'teal',
  variant = 'subtle',
  hoverable = false,
  borderRadius = '2xl',
  borderWidth = variant === 'solid' ? '0px' : '1px',
  p = 6,
  boxShadow,
  position = 'relative',
  overflow = 'hidden',
  ...props
}: GradientCardProps) => {
  const isLight = useColorModeValue(true, false);
  const bgGradient = gradientMap[gradient][variant][isLight ? 'light' : 'dark'];
  const shadow = boxShadow || shadowMap[gradient][variant][isLight ? 'light' : 'dark'];
  const borderColor = useColorModeValue(
    borderColorMap[gradient].light,
    borderColorMap[gradient].dark
  );
  const hoverShadow = shadowMap[gradient][variant === 'solid' ? 'solid' : 'glow'][isLight ? 'light' : 'dark'];
  const hoverBorderColor = useColorModeValue(
    borderColorMap[gradient].light.replace('0.2', '0.4'),
    borderColorMap[gradient].dark.replace('0.4', '0.6')
  );

  return (
    <Box
      bg={bgGradient}
      borderRadius={borderRadius}
      borderWidth={borderWidth}
      borderColor={borderColor}
      p={p}
      boxShadow={shadow}
      position={position}
      overflow={overflow}
      transition="all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
      transform={hoverable ? 'translateY(0)' : 'none'}
      _hover={
        hoverable
          ? {
              transform: 'translateY(-4px)',
              boxShadow: hoverShadow,
              borderColor: hoverBorderColor,
            }
          : {}
      }
      _before={
        variant === 'glow'
          ? {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              borderRadius: borderRadius,
              padding: '1px',
              background: bgGradient,
              WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              WebkitMaskComposite: 'xor',
              maskComposite: 'exclude',
              pointerEvents: 'none',
            }
          : {}
      }
      {...props}
    >
      {/* Animated gradient overlay for glow effect */}
      {variant === 'glow' && (
        <Box
          position="absolute"
          top="-50%"
          left="-50%"
          width="200%"
          height="200%"
          bg={`radial-gradient(circle, ${useColorModeValue(
            borderColorMap[gradient].light.replace('0.2', '0.1'),
            borderColorMap[gradient].dark.replace('0.4', '0.2')
          )} 0%, transparent 70%)`}
          opacity={0.5}
          animation="pulse 3s ease-in-out infinite"
          pointerEvents="none"
          css={{
            '@keyframes pulse': {
              '0%, 100%': {
                opacity: 0.3,
                transform: 'scale(1)',
              },
              '50%': {
                opacity: 0.6,
                transform: 'scale(1.1)',
              },
            },
          }}
        />
      )}
      
      {/* Content wrapper with relative positioning */}
      <Box position="relative" zIndex={1}>
        {children}
      </Box>
    </Box>
  );
};
