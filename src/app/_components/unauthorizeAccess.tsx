'use client';

import { Box, Heading, Text, VStack } from '@chakra-ui/react';
import { Button } from '@/components/ui/button';
import { getSelfFromCookies, useSelf } from '../_hooks/useSelf';

import { Fragment } from 'react';
import { IUserType } from '../_types';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';

const MotionBox = motion(Box);

const UnauthorizedAccess = ({ allowedUserTypes, children }: { allowedUserTypes: IUserType; children: any }) => {
  const router = useRouter();
  const { self } = useSelf();
  //   const { self, selfLoading } = useSelf();
  const handleRedirect = () => {
    router.push('/');
  };

  if (self?.userType && !allowedUserTypes.includes(self?.userType)) {
    return (
      <Box
        minH="100vh"
        w="100vw"
        display="flex"
        alignItems="center"
        justifyContent="center"
        bgGradient="linear-gradient(to bottom right, var(--chakra-colors-red-50), var(--chakra-colors-red-100))"
        px={4}
      >
        <VStack gap={8} textAlign="center" maxW="lg" p={10} bg="white" boxShadow="2xl" borderRadius="2xl">
          <MotionBox initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6 }}>
            <svg width="140" height="140" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="32" cy="32" r="30" fill="#FED7D7" />
              <path
                d="M32 12C25.3726 12 20 17.3726 20 24V28H18C16.8954 28 16 28.8954 16 30V48C16 49.1046 16.8954 50 18 50H46C47.1046 50 48 49.1046 48 48V30C48 28.8954 47.1046 28 46 28H44V24C44 17.3726 38.6274 12 32 12ZM22 24C22 18.4772 26.4772 14 32 14C37.5228 14 42 18.4772 42 24V28H22V24ZM18 30H46V48H18V30Z"
                fill="#C53030"
              />
              <circle cx="32" cy="39" r="3" fill="white" />
            </svg>
          </MotionBox>
          <Heading size="lg" color="red.500">
            Access Denied
          </Heading>
          <Text fontSize="md" color="gray.600">
            You’ve tried to access a page you’re not authorized to view. Please return to a valid section of the application.
          </Text>
          <Button colorPalette="red" onClick={handleRedirect}>
            Return Home
          </Button>
        </VStack>
      </Box>
    );
  } else {
    return <Fragment>{children}</Fragment>;
  }
};

export default UnauthorizedAccess;
