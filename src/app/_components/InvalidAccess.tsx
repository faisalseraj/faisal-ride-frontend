'use client';

import { Box, Heading, Text, VStack } from '@chakra-ui/react';

import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';

const MotionBox = motion(Box);

const InvalidAccess = () => {
  const router = useRouter();

  const handleRedirect = () => {
    router.push('/');
  };

  return (
    <Box
      minH="100vh"
      w="100vw"
      display="flex"
      alignItems="center"
      justifyContent="center"
      bgGradient="linear-gradient(to bottom right, var(--chakra-colors-orange-50), var(--chakra-colors-orange-100))"
      px={4}
    >
      <VStack
        gap={8}
        textAlign="center"
        maxW="lg"
        p={10}
        bg="white"
        boxShadow="2xl"
        borderRadius="2xl"
      >
        <MotionBox
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <svg
            width="140"
            height="140"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="32" cy="32" r="30" fill="#FEEBC8" />
            <path
              d="M32 20V36"
              stroke="#DD6B20"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx="32" cy="44" r="2" fill="#DD6B20" />
          </svg>
        </MotionBox>
        <Heading size="lg" color="orange.500">
          Invalid or Missing Access
        </Heading>
        <Text fontSize="md" color="gray.600">
          This page requires certain information or a valid token to proceed. Please verify your access or try again.
        </Text>
        <Button variant="solid" colorPalette="orange" onClick={handleRedirect}>
          Return Home
        </Button>
      </VStack>
    </Box>
  );
};

export default InvalidAccess;
