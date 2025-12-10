'use client';

import { Alert, Box, Container, HStack, Stack, Text } from '@chakra-ui/react';
import { Mail, X } from 'lucide-react';

import ButtonComponent from '@/components/Buttons/Button';
import { sendVerificationEmail } from '@/app/_services/users.service';
import { toaster } from '@/components/ui/toaster';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useMutation } from '@tanstack/react-query';
import { useSelf } from '@/app/_hooks/useSelf';
import { useState } from 'react';

export const EmailVerificationBanner = () => {
  const { self } = useSelf();
  const [isDismissed, setIsDismissed] = useState(false);

  // Theme colors
  const bannerBg = useColorModeValue('orange.50', 'orange.900');
  const bannerBorder = useColorModeValue('orange.200', 'orange.700');
  const textColor = useColorModeValue('orange.800', 'orange.100');
  const iconColor = useColorModeValue('orange.500', 'orange.300');

  // Mutation for sending verification email
  const { mutate: resendVerification, isPending } = useMutation({
    mutationFn: sendVerificationEmail,
    onSuccess: (data) => {
      toaster.create({
        title: 'Verification Email Sent',
        description: data?.message || 'Please check your email inbox and click the verification link.',
        type: 'success',
        duration: 5000,
      });
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Failed to Send Email',
        description: error?.message || 'Something went wrong. Please try again later.',
        type: 'error',
        duration: 5000,
      });
    },
  });

  // Don't show banner if:
  // - User is not loaded
  // - Email is verified
  // - User doesn't have a dummy email (they registered with real email)
  // - Banner was dismissed
  // - User is not a tow-requester or PSP
  const shouldShowBanner = 
    self && 
    (!self.isEmailVerified || !self.isVerified) && 
    !self.email?.toLowerCase().includes('dummy') &&
    !isDismissed &&
    (self.userType === 'tow-requester' || self.userType?.includes('parking-spaces-provider'));

  if (!shouldShowBanner) {
    return null;
  }

  return (
    <Box
      bg={bannerBg}
      borderBottomWidth="1px"
      borderBottomColor={bannerBorder}
      py={2}
    >
      <Container maxW="7xl">
        <Stack direction={{ base: 'column', md: 'row' }} justify="space-between" align={{ base: 'stretch', md: 'center' }} gap={{ base: 3, md: 4 }}>
          <HStack gap={3} flex={1}>
            <Mail size={20} color={iconColor} style={{ flexShrink: 0 }} />
            <Text fontSize={{ base: 'xs', md: 'sm' }} color={textColor} fontWeight="medium">
              Please verify your email address to receive important updates about your tow requests.
            </Text>
          </HStack>
          
          <HStack gap={2} justify={{ base: 'flex-end', md: 'flex-start' }}>
            <ButtonComponent
              size={{ base: 'xs', md: 'sm' }}
              variant="solid"
              bg="orange.500"
              color="white"
              _hover={{ bg: 'orange.600' }}
              onClick={() => resendVerification()}
              isLoading={isPending}
              loadingText="Sending..."
            >
              <Mail size={14} />
              <Text display={{ base: 'none', sm: 'inline' }}>Send Verification Email</Text>
              <Text display={{ base: 'inline', sm: 'none' }}>Verify</Text>
            </ButtonComponent>
            
            <ButtonComponent
              size={{ base: 'xs', md: 'sm' }}
              color={textColor}
              _hover={{ bg: 'orange.100' }}
              onClick={() => setIsDismissed(true)}
              aria-label="Dismiss banner"
              p={1}
              minW="auto"
            >
              <X size={16} />
            </ButtonComponent>
          </HStack>
        </Stack>
      </Container>
    </Box>
  );
};

export default EmailVerificationBanner;

