'use client';

import { Alert, Box, Container, HStack, Stack, Text, VStack } from '@chakra-ui/react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { Phone, X } from 'lucide-react';
import { sendPhoneVerificationOTP, verifyPhoneNumber } from '@/app/_services/users.service';
import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import ButtonComponent from '@/components/Buttons/Button';
import InputComponent from '@/components/Inputs/CustomInputField';
import { NewInputComponent } from '@/components/Inputs/OtpInputs';
import { PinInput } from '@chakra-ui/react';
import { toaster } from '@/components/ui/toaster';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useSelf } from '@/app/_hooks/useSelf';

// Helper to check if phone is a dummy phone
const isDummyPhoneNumber = (phone?: string) => phone?.startsWith('+1000000') ?? false;

export const PhoneVerificationBanner = () => {
  const { self } = useSelf();
  const queryClient = useQueryClient();
  const [isDismissed, setIsDismissed] = useState(false);
  const [showOtpDialog, setShowOtpDialog] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [otpExpiry, setOtpExpiry] = useState(0);
  const [otpSent, setOtpSent] = useState(false);

  // Theme colors
  const bannerBg = useColorModeValue('blue.50', 'blue.900');
  const bannerBorder = useColorModeValue('blue.200', 'blue.700');
  const textColor = useColorModeValue('blue.800', 'blue.100');
  const iconColor = useColorModeValue('blue.500', 'blue.300');

  // OTP expiry countdown
  useEffect(() => {
    if (otpSent && otpExpiry > 0) {
      const timer = setInterval(() => {
        setOtpExpiry((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [otpSent, otpExpiry]);

  // Format seconds to MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Mutation for sending phone verification OTP
  const { mutate: sendOtp, isPending: isSendingOtp } = useMutation({
    mutationFn: () => sendPhoneVerificationOTP(phoneNumber || undefined),
    onSuccess: (data) => {
      setOtpSent(true);
      setOtpExpiry(300); // 5 minutes
      toaster.create({
        title: 'Verification Code Sent',
        description: data?.message || 'Please check your phone for the verification code.',
        type: 'success',
        duration: 5000,
      });
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Failed to Send OTP',
        description: error?.message || 'Something went wrong. Please try again later.',
        type: 'error',
        duration: 5000,
      });
    },
  });

  // Mutation for verifying phone
  const { mutate: verifyPhone, isPending: isVerifying } = useMutation({
    mutationFn: () => verifyPhoneNumber({ phoneNumber: phoneNumber || self?.phoneNumber, otp }),
    onSuccess: (data) => {
      toaster.create({
        title: 'Phone Verified',
        description: data?.message || 'Your phone number has been verified successfully!',
        type: 'success',
        duration: 5000,
      });
      setShowOtpDialog(false);
      queryClient.invalidateQueries();
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Verification Failed',
        description: error?.message || 'Invalid or expired code. Please try again.',
        type: 'error',
        duration: 5000,
      });
    },
  });

  // Handle opening the verification dialog
  const handleVerifyClick = () => {
    // If user has a dummy phone, they need to enter a new one
    if (isDummyPhoneNumber(self?.phoneNumber)) {
      setPhoneNumber('');
    } else {
      setPhoneNumber(self?.phoneNumber || '');
    }
    setOtp('');
    setOtpSent(false);
    setShowOtpDialog(true);
  };

  // Don't show banner if:
  // - User is not loaded
  // - Phone is verified
  // - Banner was dismissed
  // - User is not a tow-requester or PSP
  const shouldShowBanner =
    self &&
    self.isPhoneNumberVerified === false &&
    !isDismissed &&
    (self.userType === 'tow-requester' || self.userType?.includes('parking-spaces-provider'));

  if (!shouldShowBanner) {
    return null;
  }

  const hasDummyPhone = isDummyPhoneNumber(self?.phoneNumber);

  return (
    <>
      <Box bg={bannerBg} borderBottomWidth="1px" borderBottomColor={bannerBorder} py={2}>
        <Container maxW="7xl">
          <Stack
            direction={{ base: 'column', md: 'row' }}
            justify="space-between"
            align={{ base: 'stretch', md: 'center' }}
            gap={{ base: 3, md: 4 }}
          >
            <HStack gap={3} flex={1}>
              <Phone size={20} color={iconColor} style={{ flexShrink: 0 }} />
              <Text fontSize={{ base: 'xs', md: 'sm' }} color={textColor} fontWeight="medium">
                {hasDummyPhone
                  ? 'Please add and verify your phone number to receive important updates via SMS.'
                  : 'Please verify your phone number to receive important updates via SMS.'}
              </Text>
            </HStack>

            <HStack gap={2} justify={{ base: 'flex-end', md: 'flex-start' }}>
              <ButtonComponent
                size={{ base: 'xs', md: 'sm' }}
                variant="solid"
                bg="blue.500"
                color="white"
                _hover={{ bg: 'blue.600' }}
                onClick={handleVerifyClick}
              >
                <Phone size={14} />
                <Text display={{ base: 'none', sm: 'inline' }}>{hasDummyPhone ? 'Add Phone Number' : 'Verify Phone'}</Text>
                <Text display={{ base: 'inline', sm: 'none' }}>Verify</Text>
              </ButtonComponent>

              <ButtonComponent
                size={{ base: 'xs', md: 'sm' }}
                color={textColor}
                _hover={{ bg: 'blue.100' }}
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

      {/* Phone Verification Dialog */}
      <DialogComponent
        size="md"
        isOpen={showOtpDialog}
        onOpenChange={(e) => setShowOtpDialog(e.open)}
        title={hasDummyPhone ? 'Add Phone Number' : 'Verify Phone Number'}
      >
        <VStack gap={4} align="stretch">
          {/* Phone number input - only show if dummy phone or OTP not sent yet */}
          {(hasDummyPhone || !otpSent) && (
            <>
              <Text fontSize="sm" color="gray.600">
                {hasDummyPhone
                  ? 'Enter your phone number to receive a verification code.'
                  : 'We will send a verification code to your phone number.'}
              </Text>

              <InputComponent
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="Enter phone number (e.g., +1234567890)"
                type="tel"
                label="Phone Number"
                disabled={otpSent}
              />

              {!otpSent && (
                <ButtonComponent
                  bg="blue.500"
                  onClick={() => sendOtp()}
                  isLoading={isSendingOtp}
                  disabled={!phoneNumber || phoneNumber.length < 10}
                >
                  Send Verification Code
                </ButtonComponent>
              )}
            </>
          )}

          {/* OTP input - show after OTP is sent */}
          {otpSent && (
            <>
              <Alert.Root status="info" variant="subtle" borderRadius="md" p={3}>
                <Alert.Indicator />
                <Alert.Description fontSize="sm">
                  A verification code has been sent to <strong>{phoneNumber || self?.phoneNumber}</strong>
                </Alert.Description>
              </Alert.Root>

              <VStack gap={2}>
                <Text fontSize="sm" fontWeight="medium">
                  Enter 4-digit code:
                </Text>
                <HStack justify="center">
                  <NewInputComponent
                    isLoading={isVerifying}
                    width={{ base: '4rem', sm: '4rem', md: '5rem' }}
                    height={{ base: '4rem', sm: '4rem', md: '5rem' }}
                    fontSize={{
                      base: 'xx-large',
                      md: 'x-large',
                      lg: 'xxx-large',
                      xl: 'xxx-large',
                    }}
                    otpColor="#ff6b6b"
                    onComplete={(details: any) => {
                      debugger
                      setOtp(details.valueAsString);
                    }}
                  />
                </HStack>
                <Text fontSize="sm" color={otpExpiry <= 60 ? 'red.500' : 'gray.600'} textAlign="center">
                  {otpExpiry > 0 ? (
                    <>
                      Code expires in <strong>{formatTime(otpExpiry)}</strong>
                    </>
                  ) : (
                    <Text color="red.500">Code expired. Please request a new one.</Text>
                  )}
                </Text>
              </VStack>

              <HStack justify="center" gap={4}>
                <ButtonComponent
                  variant="outline"
                  onClick={() => {
                    setOtp('');
                    sendOtp();
                  }}
                  isLoading={isSendingOtp}
                  disabled={otpExpiry > 240} // Can only resend after 1 minute
                >
                  Resend Code
                </ButtonComponent>
                <ButtonComponent
                  bg="blue.500"
                  onClick={() => verifyPhone()}
                  isLoading={isVerifying}
                  disabled={otp.length !== 4 || otpExpiry <= 0}
                >
                  Verify Phone
                </ButtonComponent>
              </HStack>

              {otpExpiry > 240 && (
                <Text fontSize="xs" color="gray.500" textAlign="center">
                  You can request a new code in {formatTime(otpExpiry - 240)}
                </Text>
              )}
            </>
          )}
        </VStack>
      </DialogComponent>
    </>
  );
};

export default PhoneVerificationBanner;
