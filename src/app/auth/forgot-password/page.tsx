'use client'

import * as yup from 'yup';

import { FormProvider, useForm } from 'react-hook-form';
import React, { useEffect, useState } from 'react';

import { AdminAuthScreen } from '@/app/_components/Signin/CentralizedSignIn';
import { Box } from '@chakra-ui/react';
import ButtonComponent from '@/components/Buttons/Button';
import { IContactSupportEmail } from '@/app/_types/Email';
import InputComponent from '@/components/Inputs/CustomInputField';
import InputComponentControlled from '@/components/Inputs/CustomInputFieldControlled';
import dynamic from 'next/dynamic';
import { useForgotPassword } from '@/app/_hooks/useForgotPassword';
import { yupResolver } from '@hookform/resolvers/yup';

const ConsistentFooter = dynamic(() => import('../../_components/ConsistentFooter'), {
  loading: () => (
    <Box h="60px" w="100%" bg="gray.100" />
  ),
  ssr: false
});

const ResetpasswordEmail = () => {
  const { forgotPassword, isLoading } = useForgotPassword();

  const schema = yup.object({
    email: yup.string().required().label('Email')
  });
  const form = useForm({ resolver: yupResolver(schema) });
  const [error, setError] = useState<React.ReactNode | null>(null);

  useEffect(() => {
    let erTimeout: any = null;
    if (error) {
      erTimeout = setTimeout(() => {
        setError(null);
      }, 5000);
    }
    return () => clearTimeout(erTimeout);
  }, [error]);

  const onSubmit = async () => {
    setError(null);

    try {
      const { email } = form.getValues() as IContactSupportEmail;
      await forgotPassword({ email });
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <Box maxW={'100%'} mx="auto" minH="100vh" display="flex" flexDirection="column">
      <Box flex="1">
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <AdminAuthScreen
              hidePartnerLogin
              title={"Forgot Password"}
              subTitle={"Enter your email to receive a password reset link to reset your password and regain access to your account."}
              cardTitle={"Enter your email to get password reset link"}
              noWelcome
            >
              <InputComponentControlled
                name="email"
                label={"Email"}
                placeholder={"Enter your email"}
                width="100%"
              />

              <Box mt={16} />
              <ButtonComponent
              className='gradient-btn'
                w={{ base: '100%', md: '100%' }}
                type="submit"
                loading={form.formState.isSubmitting || isLoading}
              >
                {"Request reset password"}
              </ButtonComponent>
            </AdminAuthScreen>
          </form>
        </FormProvider>
      </Box>
      <ConsistentFooter showThemeToggle={false} />
    </Box>
  );
};

export default ResetpasswordEmail;
