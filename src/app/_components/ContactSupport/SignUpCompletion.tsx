import * as yup from 'yup';

import { Box, Text } from '@chakra-ui/react';
import { Button } from '@/components/ui/button';
import { FormProvider, useForm } from 'react-hook-form';
import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import { AdminAuthScreen } from '../Signin/CentralizedSignIn';
import ButtonComponent from '@/components/Buttons/Button';
import InputComponent from '@/components/Inputs/CustomInputField';
import InputComponentControlled from '@/components/Inputs/CustomInputFieldControlled';
import Link from 'next/link';
import { clearCookies } from '@/app/_utils/clearCookies';
import { deleteCookie } from 'cookies-next/client';
import { routes } from '@/app/_routes/routes';
import { useQueryClient } from '@tanstack/react-query';
import { useSetPassword } from '@/app/_hooks/useForgotPassword';
import { yupResolver } from '@hookform/resolvers/yup';

export const passwordSchema = () =>
  yup.object({
    password: yup
      .string()
      .required()
      .required('Password is required')
      .min(8, 'Password must be at least 8 characters long')
      .matches(/^(?=.*[a-z])(?=.*[A-Z]).*$/, 'Password must include both uppercase and lowercase letters'),
    retypedPassword: yup.string().oneOf([yup.ref('password')], "Password and confirm password doesn't matched"),
  });
type SignUpCompletionProps = {
  token: string;
  title: React.ReactNode;
  buttonText: React.ReactNode;
  redirectTo: string;
};

export const SignUpCompletion = ({ token, title, buttonText, redirectTo }: SignUpCompletionProps) => {
  const [_, isFirstLogin] = useSearchParams();

  const form = useForm({ resolver: yupResolver(passwordSchema()) });
  const { push } = useRouter();
  const [error, setError] = useState<React.ReactNode | null>(null);
  const queryClient = useQueryClient();
  const { setPassword, isLoading } = useSetPassword();
  const [isExpired, setIsExpired] = useState(false);
  const submit = async () => {
    setError(null);

    try {
      const password = form.getValues('password');
      clearCookies();

      // await localStorage.clear();
      const response: any = await setPassword({ password, token } as any);
      setIsExpired(true);
      queryClient.invalidateQueries();

      return null;
    } catch (err: any) {
      console.log(err);
      if (err?.message?.includes('Token has been expired')) {
        setIsExpired(true);
      }
    }
  };

  return (
    <Box mx="auto">
      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(submit)}>
          <AdminAuthScreen
            title={
              isFirstLogin?.[1]
                ? 'Welcome! Set Your Password to Activate Your Account'
                : 'Reset Password & Restore Account Access'
            }
            subTitle={
              isFirstLogin?.[1]
                ? 'Create a new password to complete your account setup and start using our services. Ensure your account security by choosing a strong password.'
                : 'Reset your password to regain access to your account. If your account was blocked due to suspicious activity, this process will help verify your identity and restore access. Enter a new password to secure your account and resume using our services.'
            }
            cardTitle={isFirstLogin?.[1] ? 'Create New Password' : 'Enter New Password'}
            cardSubtitle={
              <Text w="100%" color='gray.600' textAlign={{ md: 'left', base: 'center' }}>
                Create your new password
              </Text>
            }
          >
            {/* <Heading textAlign="center" textTransform={'capitalize'}>
                {title}
              </Heading> */}
            <Box m={{ md: 0, base: 8 }} />

            <InputComponentControlled
              name="password"
              type="password"
              label={'New Password'}
              placeholder={'Enter your new password'}
            />
            <InputComponentControlled
              name="retypedPassword"
              type="password"
              label={'Confirm your new password'}
              placeholder={'Confirm new password'}
            />

            <Box mt={{ md: 24, base: 16 }}>
              {isExpired ? (
                <Text mb={4}>
                  <Link href={routes.app.resetPasswordEmail}>
                    <Text textDecor={'underline'} color="green.600" cursor={'pointer'} textAlign={'right'} mt={2}>
                      Request a new token
                    </Text>
                  </Link>
                </Text>
              ) : null}
            </Box>
            <ButtonComponent
              className="gradient-btn"
              width={'100%'}
              type="submit"
              isLoading={form.formState.isSubmitting || isLoading}
              loading={form.formState.isSubmitting || isLoading}
            >
              {buttonText}
            </ButtonComponent>
          </AdminAuthScreen>
        </form>
      </FormProvider>
    </Box>
  );
};
