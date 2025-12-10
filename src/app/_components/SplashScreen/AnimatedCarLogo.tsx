'use client';

import { Box, } from '@chakra-ui/react';
import React from 'react';
import { keyframes } from '@emotion/react';

// Keyframe animations
const carMove = keyframes`
  0% { transform: translateX(-100px); }
  50% { transform: translateX(0px); }
  100% { transform: translateX(100px); }
`;

const wheelSpin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

const bounce = keyframes`
  0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
  40% { transform: translateY(-10px); }
  60% { transform: translateY(-5px); }
`;

const pulse = keyframes`
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.05); opacity: 0.8; }
  100% { transform: scale(1); opacity: 1; }
`;

const roadMove = keyframes`
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
`;

const headlightBlink = keyframes`
  0%, 90%, 100% { opacity: 1; }
  95% { opacity: 0.3; }
`;

interface AnimatedCarLogoProps {
  size?: number;
  color?: string;
  isAnimating?: boolean;
}

export const AnimatedCarLogo: React.FC<AnimatedCarLogoProps> = ({ 
  size = 120, 
  color = '#3182ce',
  isAnimating = true 
}) => {
  const carAnimation = isAnimating ? `${carMove} 3s ease-in-out infinite` : 'none';
  const wheelAnimation = isAnimating ? `${wheelSpin} 0.5s linear infinite` : 'none';
  const bounceAnimation = isAnimating ? `${bounce} 2s ease-in-out infinite` : 'none';
  const pulseAnimation = isAnimating ? `${pulse} 2s ease-in-out infinite` : 'none';

  return (
    <Box
      position="relative"
      width={`${size}px`}
      height={`${size * 0.6}px`}
      animation={carAnimation}
      display="flex"
      alignItems="center"
      justifyContent="center"
    >
      {/* Car Body */}
      <Box
        position="relative"
        width={`${size * 0.8}px`}
        height={`${size * 0.4}px`}
        bg={color}
        borderRadius="20px 20px 8px 8px"
        boxShadow="0 4px 8px rgba(0,0,0,0.2)"
        animation={bounceAnimation}
      >
        {/* Car Roof */}
        <Box
          position="absolute"
          top="-8px"
          left="50%"
          transform="translateX(-50%)"
          width={`${size * 0.5}px`}
          height={`${size * 0.25}px`}
          bg={color}
          borderRadius="15px 15px 5px 5px"
          boxShadow="inset 0 2px 4px rgba(0,0,0,0.1)"
        />
        
        {/* Windshield */}
        <Box
          position="absolute"
          top="2px"
          left="50%"
          transform="translateX(-50%)"
          width={`${size * 0.45}px`}
          height={`${size * 0.2}px`}
          bg="rgba(255,255,255,0.3)"
          borderRadius="12px 12px 3px 3px"
        />
        
        {/* Headlights */}
        <Box
          position="absolute"
          top="8px"
          left="8px"
          width="12px"
          height="8px"
          bg="yellow.300"
          borderRadius="50%"
          boxShadow="0 0 10px rgba(255,255,0,0.8)"
          animation={isAnimating ? `${headlightBlink} 2s ease-in-out infinite` : 'none'}
        />
        <Box
          position="absolute"
          top="8px"
          right="8px"
          width="12px"
          height="8px"
          bg="yellow.300"
          borderRadius="50%"
          boxShadow="0 0 10px rgba(255,255,0,0.8)"
          animation={isAnimating ? `${headlightBlink} 2s ease-in-out infinite` : 'none'}
        />
        
        {/* Front Wheel */}
        <Box
          position="absolute"
          bottom="-8px"
          left="12px"
          width="20px"
          height="20px"
          bg="gray.800"
          borderRadius="50%"
          animation={wheelAnimation}
          boxShadow="0 2px 4px rgba(0,0,0,0.3)"
        >
          {/* Wheel Spokes */}
          <Box
            position="absolute"
            top="50%"
            left="50%"
            transform="translate(-50%, -50%)"
            width="2px"
            height="12px"
            bg="gray.400"
            borderRadius="1px"
          />
          <Box
            position="absolute"
            top="50%"
            left="50%"
            transform="translate(-50%, -50%) rotate(90deg)"
            width="2px"
            height="12px"
            bg="gray.400"
            borderRadius="1px"
          />
        </Box>
        
        {/* Rear Wheel */}
        <Box
          position="absolute"
          bottom="-8px"
          right="12px"
          width="20px"
          height="20px"
          bg="gray.800"
          borderRadius="50%"
          animation={wheelAnimation}
          boxShadow="0 2px 4px rgba(0,0,0,0.3)"
        >
          {/* Wheel Spokes */}
          <Box
            position="absolute"
            top="50%"
            left="50%"
            transform="translate(-50%, -50%)"
            width="2px"
            height="12px"
            bg="gray.400"
            borderRadius="1px"
          />
          <Box
            position="absolute"
            top="50%"
            left="50%"
            transform="translate(-50%, -50%) rotate(90deg)"
            width="2px"
            height="12px"
            bg="gray.400"
            borderRadius="1px"
          />
        </Box>
        
        {/* Exhaust Smoke */}
        {isAnimating && (
          <Box
            position="absolute"
            right="-20px"
            top="50%"
            transform="translateY(-50%)"
            width="30px"
            height="20px"
            opacity="0.6"
          >
            <Box
              position="absolute"
              right="0"
              top="0"
              width="8px"
              height="8px"
              bg="gray.300"
              borderRadius="50%"
              animation={`${pulse} 1s ease-in-out infinite`}
            />
            <Box
              position="absolute"
              right="6px"
              top="2px"
              width="6px"
              height="6px"
              bg="gray.200"
              borderRadius="50%"
              animation={`${pulse} 1.2s ease-in-out infinite`}
            />
            <Box
              position="absolute"
              right="12px"
              top="4px"
              width="4px"
              height="4px"
              bg="gray.100"
              borderRadius="50%"
              animation={`${pulse} 1.4s ease-in-out infinite`}
            />
          </Box>
        )}
      </Box>
      
      {/* Road Lines */}
      {isAnimating && (
        <Box
          position="absolute"
          bottom="-15px"
          left="0"
          right="0"
          height="2px"
          bg="white"
          opacity="0.8"
          borderRadius="1px"
          boxShadow="0 0 10px rgba(255,255,255,0.5)"
          overflow="hidden"
        >
          <Box
            position="absolute"
            top="0"
            left="0"
            right="0"
            height="100%"
            bg="repeating-linear-gradient(90deg, transparent, transparent 10px, rgba(255,255,255,0.8) 10px, rgba(255,255,255,0.8) 20px)"
            animation={`${roadMove} 1s linear infinite`}
          />
        </Box>
      )}
    </Box>
  );
};
