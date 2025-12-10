'use client';

import * as yup from 'yup';

import { Alert, Box, ButtonGroup, HStack, Spacer, Text, VStack } from '@chakra-ui/react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { FormProvider, useForm } from 'react-hook-form';
import { NewInputComponent, OTPInputV2 } from '@/components/Inputs/OtpInputs';
import {
  sendPhoneVerificationOTP,
  setupEmailAndPassword,
  setupPasswordAndName,
  setupPhoneAndPassword,
  verifyPhoneNumber,
} from '@/app/_services/users.service';
import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import ButtonComponent from '@/components/Buttons/Button';
import InputComponentControlled from '@/components/Inputs/CustomInputFieldControlled';
import { pick } from 'lodash';
import { toaster } from '@/components/ui/toaster';
import { yupResolver } from '@hookform/resolvers/yup';

// ✅ Yup validation schema for password only (non-dummy email users)
const passwordOnlySchema = yup.object().shape({
  password: yup.string().required('Password is required').min(6, 'Password must be at least 6 characters'),
  retypedPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'Passwords must match')
    .required('Please confirm your password'),
});

// ✅ Yup validation schema for email + password (dummy email users)
const emailAndPasswordSchema = yup.object().shape({
  email: yup.string().required('Email is required').email('Please enter a valid email address'),
  password: yup.string().required('Password is required').min(6, 'Password must be at least 6 characters'),
  retypedPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'Passwords must match')
    .required('Please confirm your password'),
});

// ✅ Yup validation schema for phone + password (dummy phone users)
const phoneAndPasswordSchema = yup.object().shape({
  phoneNumber: yup.string().required('Phone number is required').min(10, 'Please enter a valid phone number'),
  password: yup.string().required('Password is required').min(6, 'Password must be at least 6 characters'),
  retypedPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'Passwords must match')
    .required('Please confirm your password'),
});

type PasswordOnlyFormValues = yup.InferType<typeof passwordOnlySchema>;
type EmailAndPasswordFormValues = yup.InferType<typeof emailAndPasswordSchema>;
type PhoneAndPasswordFormValues = yup.InferType<typeof phoneAndPasswordSchema>;

// Helper to check if phone is a dummy phone
const isDummyPhoneNumber = (phone?: string) => phone?.startsWith('+1000000') ?? false;

interface AccountSetupFormProps {
  /** Whether to render as a dialog/popup or inline */
  asDialog?: boolean;
  /** User's current email (to detect dummy email) */
  email?: string;
  /** User's current phone (to detect dummy phone) */
  phoneNumber?: string;
  /** Whether the user needs to set a password */
  isDefaultPassword?: boolean;
  /** Callback when setup is complete */
  onComplete?: () => void;
  /** Dialog title override */
  dialogTitle?: string;
}

export const AccountSetupForm = ({
  asDialog = true,
  email,
  phoneNumber,
  isDefaultPassword = true,
  onComplete,
  dialogTitle,
}: AccountSetupFormProps) => {
  const queryClient = useQueryClient();

  // Track if email setup is complete (pending verification)
  const [emailSetupComplete, setEmailSetupComplete] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');

  // Track if phone setup needs OTP verification
  const [phoneOtpStep, setPhoneOtpStep] = useState(false);
  const [submittedPhone, setSubmittedPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpExpiry, setOtpExpiry] = useState(300); // 5 minutes in seconds

  // Check if user has a dummy email or dummy phone
  const hasDummyEmail = email?.startsWith('dummyemail') ?? false;
  const hasDummyPhone = isDummyPhoneNumber(phoneNumber);

  // OTP expiry countdown
  useEffect(() => {
    if (phoneOtpStep && otpExpiry > 0) {
      const timer = setInterval(() => {
        setOtpExpiry((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [phoneOtpStep, otpExpiry]);

  // Format seconds to MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Form for password only (regular users)
  const passwordForm = useForm<PasswordOnlyFormValues>({
    resolver: yupResolver(passwordOnlySchema),
  });

  // Form for email + password (dummy email users)
  const emailForm = useForm<EmailAndPasswordFormValues>({
    resolver: yupResolver(emailAndPasswordSchema),
  });

  // Form for phone + password (dummy phone users)
  const phoneForm = useForm<PhoneAndPasswordFormValues>({
    resolver: yupResolver(phoneAndPasswordSchema),
  });

  // Mutation for password-only setup
  const { mutateAsync: setupPassword, isPending: isSettingPassword } = useMutation({
    mutationFn: (data: PasswordOnlyFormValues) => setupPasswordAndName(pick(data, ['password'])),
    onSuccess: (d: any) => {
      toaster.create({
        title: 'Success',
        description: d.message || 'Account setup complete!',
        type: 'success',
        duration: 10000,
      });
      queryClient.invalidateQueries();
      onComplete?.();
    },
    onError: (err) => {
      toaster.create({
        title: 'Error',
        description: err?.message,
        type: 'error',
        duration: 10000,
      });
      console.error('Setup failed', err);
    },
  });

  // Mutation for email + password setup (dummy email users)
  const { mutateAsync: setupEmailPassword, isPending: isSettingEmailPassword } = useMutation({
    mutationFn: (data: EmailAndPasswordFormValues) => setupEmailAndPassword({ email: data.email, password: data.password }),
    onSuccess: (d: any, variables) => {
      setSubmittedEmail(variables.email);
      setEmailSetupComplete(true);
      toaster.create({
        title: 'Verification Email Sent',
        description: d.message || 'Please check your email to verify your new email address.',
        type: 'success',
        duration: 15000,
      });
      queryClient.invalidateQueries();
    },
    onError: (err) => {
      toaster.create({
        title: 'Error',
        description: err?.message,
        type: 'error',
        duration: 10000,
      });
      console.error('Setup failed', err);
    },
  });

  // Mutation for phone + password setup (dummy phone users)
  const { mutateAsync: setupPhonePassword, isPending: isSettingPhonePassword } = useMutation({
    mutationFn: (data: PhoneAndPasswordFormValues) =>
      setupPhoneAndPassword({ phoneNumber: data.phoneNumber, password: data.password }),
    onSuccess: (d: any, variables) => {
      setSubmittedPhone(variables.phoneNumber);
      setPhoneOtpStep(true);
      setOtpExpiry(300); // Reset to 5 minutes
      toaster.create({
        title: 'OTP Sent',
        description: d.message || 'Please enter the verification code sent to your phone.',
        type: 'success',
        duration: 10000,
      });
    },
    onError: (err) => {
      toaster.create({
        title: 'Error',
        description: err?.message,
        type: 'error',
        duration: 10000,
      });
      console.error('Setup failed', err);
    },
  });

  // Mutation for verifying phone OTP
  const { mutateAsync: verifyPhoneOtp, isPending: isVerifyingPhone } = useMutation({
    mutationFn: () => verifyPhoneNumber({ phoneNumber: submittedPhone, otp }),
    onSuccess: (d: any) => {
      toaster.create({
        title: 'Success',
        description: d.message || 'Phone number verified successfully!',
        type: 'success',
        duration: 10000,
      });
      queryClient.invalidateQueries();
      onComplete?.();
    },
    onError: (err) => {
      toaster.create({
        title: 'Error',
        description: err?.message,
        type: 'error',
        duration: 10000,
      });
      console.error('Verification failed', err);
    },
  });

  // Mutation for resending phone OTP
  const { mutateAsync: resendOtp, isPending: isResendingOtp } = useMutation({
    mutationFn: () => sendPhoneVerificationOTP(submittedPhone),
    onSuccess: (d: any) => {
      setOtpExpiry(300); // Reset timer
      setOtp(''); // Clear previous OTP
      toaster.create({
        title: 'OTP Sent',
        description: d.message || 'A new verification code has been sent to your phone.',
        type: 'success',
        duration: 10000,
      });
    },
    onError: (err) => {
      toaster.create({
        title: 'Error',
        description: err?.message,
        type: 'error',
        duration: 10000,
      });
    },
  });

  const onSubmitPassword = passwordForm.handleSubmit((data) => {
    setupPassword(data);
  });

  const onSubmitEmailPassword = emailForm.handleSubmit((data) => {
    setupEmailPassword(data);
  });

  const onSubmitPhonePassword = phoneForm.handleSubmit((data) => {
    setupPhonePassword(data);
  });

  const handleVerifyOtp = () => {
    if (otp.length !== 4) {
      toaster.create({
        title: 'Invalid OTP',
        description: 'Please enter a 4-digit verification code',
        type: 'error',
        duration: 5000,
      });
      return;
    }
    verifyPhoneOtp();
  };

  // Wrapper component - either dialog or just content
  const Wrapper = asDialog ? DialogWrapper : ContentWrapper;

  // Footer component - MainFooter only works inside Dialog context
  const Footer = ({ children }: { children: React.ReactNode }) =>
    asDialog ? <MainFooter>{children}</MainFooter> : <Box mt={4}>{children}</Box>;

  // Render phone OTP verification popup
  if (phoneOtpStep) {
    return (
      <Wrapper title="Verify Your Phone Number">
        <VStack gap="4" align="stretch">
          <Alert.Root
            status="info"
            variant="subtle"
            flexDirection="column"
            alignItems="stretch"
            justifyContent="stretch"
            borderRadius="md"
            padding={4}
          >
            <Alert.Indicator />
            <Alert.Title fontSize="lg" fontWeight="bold">
              Enter Verification Code
            </Alert.Title>
            <Spacer />
            <Alert.Description fontSize="sm">
              We've sent a 4-digit verification code to <strong>{submittedPhone}</strong>. Please enter it below to verify
              your phone number.
            </Alert.Description>
          </Alert.Root>

          <VStack gap={4}>
            <HStack justify="center">
              <NewInputComponent
                isLoading={isVerifyingPhone}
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
                  setOtp(details.valueAsString);
                  setTimeout(() => {
                    handleVerifyOtp();
                  }, 1000);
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
              onClick={() => resendOtp()}
              isLoading={isResendingOtp}
              disabled={otpExpiry > 270 || isVerifyingPhone} // Can only resend after 30 seconds
            >
              Resend Code
            </ButtonComponent>
          </HStack>

          {otpExpiry > 270 && (
            <Text fontSize="xs" color="gray.500" textAlign="center">
              You can request a new code in {formatTime(otpExpiry - 270)}
            </Text>
          )}

          {isVerifyingPhone && (
            <Text fontSize="sm" color="blue.500" textAlign="center" fontWeight="medium">
              Verifying...
            </Text>
          )}
        </VStack>
      </Wrapper>
    );
  }

  // Render "Check your email" message after successful email setup
  if (emailSetupComplete) {
    return (
      <Wrapper title="Verify Your Email">
        <VStack gap="4" align="stretch">
          <Alert.Root
            status="success"
            variant="subtle"
            flexDirection="column"
            alignItems="stretch"
            justifyContent="stretch"
            borderRadius="md"
            padding={4}
          >
            <Alert.Indicator />
            <Alert.Title fontSize="lg" fontWeight="bold">
              Verification Email Sent!
            </Alert.Title>
            <Spacer />
            <Alert.Description fontSize="sm">
              We've sent a verification link to <strong>{submittedEmail}</strong>. Please check your inbox and click the link
              to verify your email address.
            </Alert.Description>
          </Alert.Root>

          <Text fontSize="sm" color="gray.600" textAlign="center">
            After verification, you'll be able to log in with your new email and password.
          </Text>

          <Text fontSize="xs" color="gray.500" textAlign="center">
            Didn't receive the email? Check your spam folder or contact support.
          </Text>
        </VStack>
      </Wrapper>
    );
  }

  // Render form for dummy phone users (phone + password)
  if (hasDummyPhone && !hasDummyEmail) {
    return (
      <Wrapper title={dialogTitle || 'Complete Your Account Setup'}>
        <FormProvider {...phoneForm}>
          <form onSubmit={onSubmitPhonePassword}>
            <VStack gap="4" align="stretch">
              <Alert.Root
                status="warning"
                variant="subtle"
                flexDirection="column"
                alignItems="stretch"
                justifyContent="stretch"
                borderRadius="md"
                padding={4}
                mb={4}
              >
                <Alert.Indicator />
                <Alert.Title fontSize="lg" fontWeight="bold">
                  Phone Number & Password Required
                </Alert.Title>
                <Spacer />
                <Alert.Description fontSize="sm">
                  To continue using your account, please provide your phone number and set a secure password. A verification
                  code will be sent to your phone to confirm your number.
                </Alert.Description>
              </Alert.Root>

              <InputComponentControlled
                name="phoneNumber"
                type="tel"
                label="Phone Number"
                placeholder="Enter your phone number (e.g., +1234567890)"
                errorText={phoneForm.formState.errors.phoneNumber?.message}
              />

              <InputComponentControlled
                name="password"
                type="password"
                label="New Password"
                placeholder="Enter your new password"
                errorText={phoneForm.formState.errors.password?.message}
              />

              <InputComponentControlled
                name="retypedPassword"
                type="password"
                label="Confirm New Password"
                placeholder="Confirm new password"
                errorText={phoneForm.formState.errors.retypedPassword?.message}
              />
            </VStack>

            <Footer>
              <ButtonGroup>
                <ButtonComponent
                  type="submit"
                  className="gradient-btn"
                  bg="blue.500 !important"
                  isLoading={isSettingPhonePassword}
                >
                  Save & Verify Phone
                </ButtonComponent>
              </ButtonGroup>
            </Footer>
          </form>
        </FormProvider>
      </Wrapper>
    );
  }

  // Render form for dummy email users (email + password)
  if (hasDummyEmail) {
    return (
      <Wrapper title={dialogTitle || 'Complete Your Account Setup'}>
        <FormProvider {...emailForm}>
          <form onSubmit={onSubmitEmailPassword}>
            <VStack gap="4" align="stretch">
              <Alert.Root
                status="warning"
                variant="subtle"
                flexDirection="column"
                alignItems="stretch"
                justifyContent="stretch"
                borderRadius="md"
                padding={4}
                mb={4}
              >
                <Alert.Indicator />
                <Alert.Title fontSize="lg" fontWeight="bold">
                  Email & Password Required
                </Alert.Title>
                <Spacer />
                <Alert.Description fontSize="sm">
                  To continue using your account, please provide your email address and set a secure password. A verification
                  link will be sent to your email to confirm your address.
                </Alert.Description>
              </Alert.Root>

              <InputComponentControlled
                name="email"
                type="email"
                label="Email Address"
                placeholder="Enter your email address"
                errorText={emailForm.formState.errors.email?.message}
              />

              <InputComponentControlled
                name="password"
                type="password"
                label="New Password"
                placeholder="Enter your new password"
                errorText={emailForm.formState.errors.password?.message}
              />

              <InputComponentControlled
                name="retypedPassword"
                type="password"
                label="Confirm New Password"
                placeholder="Confirm new password"
                errorText={emailForm.formState.errors.retypedPassword?.message}
              />
            </VStack>

            <Footer>
              <ButtonGroup>
                <ButtonComponent
                  type="submit"
                  className="gradient-btn"
                  bg="blue.500 !important"
                  isLoading={isSettingEmailPassword}
                >
                  Save & Verify Email
                </ButtonComponent>
              </ButtonGroup>
            </Footer>
          </form>
        </FormProvider>
      </Wrapper>
    );
  }

  // Render form for regular users (password only)
  return (
    <Wrapper title={dialogTitle || 'Complete Your Setup'}>
      <FormProvider {...passwordForm}>
        <form onSubmit={onSubmitPassword}>
          <VStack gap="4" align="stretch">
            <Alert.Root
              status="info"
              variant="subtle"
              flexDirection="column"
              alignItems="stretch"
              justifyContent="stretch"
              borderRadius="md"
              padding={4}
              mb={4}
            >
              <Alert.Indicator />
              <Alert.Title fontSize="lg" fontWeight="bold">
                Complete Your Account Setup
              </Alert.Title>
              <Spacer />
              <Alert.Description fontSize="sm">
                To start using your account, please set up your password. This quick step ensures your profile is ready and
                secure.
              </Alert.Description>
            </Alert.Root>

            <InputComponentControlled
              name="password"
              type="password"
              label="New Password"
              placeholder="Enter your new password"
              errorText={passwordForm.formState.errors.password?.message}
            />

            <InputComponentControlled
              name="retypedPassword"
              type="password"
              label="Confirm New Password"
              placeholder="Confirm new password"
              errorText={passwordForm.formState.errors.retypedPassword?.message}
            />
          </VStack>

          <Footer>
            <ButtonGroup>
              <ButtonComponent type="submit" className="gradient-btn" bg="blue.500 !important" isLoading={isSettingPassword}>
                Save & Continue
              </ButtonComponent>
            </ButtonGroup>
          </Footer>
        </form>
      </FormProvider>
    </Wrapper>
  );
};

// Dialog wrapper component
const DialogWrapper = ({ children, title }: { children: React.ReactNode; title: string }) => (
  <DialogComponent
    size="md"
    isOpen={true}
    onOpenChange={() => {
      // Prevent closing the dialog
    }}
    title={title}
  >
    {children}
  </DialogComponent>
);

// Content wrapper component (no dialog, just renders content)
const ContentWrapper = ({ children, title }: { children: React.ReactNode; title: string }) => (
  <VStack align="stretch" gap={4} w="100%">
    <Text fontSize="2xl" fontWeight="bold">
      {title}
    </Text>
    {children}
  </VStack>
);

export default AccountSetupForm;
