'use client';

import * as yup from 'yup';

import { Box, Center, Text } from '@chakra-ui/react';
import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import { AdminAuthScreen } from '@/app/_components/Signin/CentralizedSignIn';
import ButtonComponent from '@/components/Buttons/Button';
import { NewInputComponent } from '@/components/Inputs/OtpInputs';
import { routes } from '@/app/_routes/routes';
import useAutoRedirect from '@/app/_hooks/useAutoRedirect';
import { useEmailWithOTPSignIn } from '@/app/_hooks/useEmailWithOTPSignin';
import { useForm } from 'react-hook-form';
import { useQueryClient } from '@tanstack/react-query';
import { yupResolver } from '@hookform/resolvers/yup';

const OTPScreen = ({ token }: any) => {
  const [attempts, setAttempts] = useState(3);
  const [cooldown, setCooldown] = useState(0);

  const { verfiyEmailOtp, resendEmailOtp, isLoading } = useEmailWithOTPSignIn(setAttempts);
  const redirectTo = useSearchParams().get('redirectTo');
  const [time, setTime] = useState(new Date().toISOString());
  const { push } = useRouter();
  const schema = yup.object({
    otp: yup.string().required('modules.OTP.validation.otp'),
  });
  const form = useForm({ resolver: yupResolver(schema) });
  const [error, setError] = useState<React.ReactNode | null>(null);
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  // Auto-clear error after 10s
  useEffect(() => {
    let erTimeout: any = null;
    if (error) {
      erTimeout = setTimeout(() => setError(null), 10000);
    }
    return () => clearTimeout(erTimeout);
  }, [error]);

  // Cooldown timer effect
  useEffect(() => {
    if (cooldown > 0) {
      const interval = setInterval(() => setCooldown((c) => c - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [cooldown]);

  const onSubmit = async (otp: string) => {
    setError(null);
    setLoading(true);
    try {
      await verfiyEmailOtp(otp, token);
    } catch (err) {
      console.log(err);
    } finally {
      queryClient.invalidateQueries();
      setAttempts((prev) => prev - 1);
      setTime(new Date().toISOString());
    }
    setLoading(false);
  };

  useAutoRedirect(() => {
    push(`${routes.admin.login}?message=Otp Expired&redirectTo=${redirectTo}`);
  }, 5 * 60);

  if (!token) {
    push(`/`);
  }

  return (
    <Box maxW="100%" mx="auto">
      <AdminAuthScreen
        title="Secure Account Verification"
        subTitle="Due to security considerations, an OTP will be dispatched to the email associated with your account."
        cardTitle="Please input the received OTP"
        noWelcome
        onGoBack={() => push(routes.admin.login + `?redirectTo=${redirectTo}`)}
        hidePartnerLogin
      >
        <Center>
          <NewInputComponent
            isLoading={isLoading}
            width={{base: '4rem',sm: '4rem',md: '5rem', }}
            height={{base: '4rem',sm: '4rem',md: '5rem',}}
            fontSize={{
              base: 'xx-large',
              md: 'x-large',
              lg: 'xxx-large',
              xl: 'xxx-large',
            }}
            otpColor="#ff6b6b"
            onComplete={(details: any) => {
              form.setValue('otp', details.valueAsString);
              onSubmit(details.valueAsString);
            }}
          />
        </Center>

        <Box mt={16} />
        <ButtonComponent
          className="gradient-btn"
          w="100%"
          type="button"
          onClick={async () => {
            setLoading(true);
            await resendEmailOtp(token);
            setCooldown(10); // start 10s cooldown
            setLoading(false);
          }}
          isLoading={isLoading || loading}
          disabled={attempts === 0 || cooldown > 0}
        >
          {cooldown > 0 ? `Retry available in ${cooldown}s` : `Retry (${attempts} remaining attempts)`}
        </ButtonComponent>

        {error && (
          <Text mt={4} color="red.500" textAlign="center">
            {error}
          </Text>
        )}
      </AdminAuthScreen>
    </Box>
  );
};

export default OTPScreen;
