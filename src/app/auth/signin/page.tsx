'use client';

import * as yup from 'yup';

import { Box, HStack, Spinner, Text, VStack } from '@chakra-ui/react';
import { FormProvider, useForm } from 'react-hook-form';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import dynamic from 'next/dynamic';
import { routes } from '@/app/_routes/routes';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useEmailWithOTPSignIn } from '@/app/_hooks/useEmailWithOTPSignin';
// Import hooks separately since they can't be dynamically imported
import { useRecaptcha } from '@/app/_components/RecaptchaV2';
import { useSelf } from '@/app/_hooks/useSelf';
import { yupResolver } from '@hookform/resolvers/yup';

// Dynamic imports for better performance
const PageSEO = dynamic(() => import('../../_components/SEO/PageSEO').then(mod => ({ default: mod.PageSEO })), {
  loading: () => null,
  ssr: true
});

const RecaptchaV2 = dynamic(() => import('@/app/_components/RecaptchaV2').then(mod => ({ 
  default: mod.RecaptchaV2
})), {
  loading: () => (
    <Box p={4} display="flex" alignItems="center" justifyContent="center">
      <Spinner size="sm" color="blue.500" />
    </Box>
  ),
  ssr: false
});

const AdminAuthScreen = dynamic(() => import('@/app/_components/Signin/CentralizedSignIn').then(mod => ({ default: mod.AdminAuthScreen })), {
  loading: () => (
    <Box 
      minH="100vh" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="xl" color="blue.500" />
        <Text color="gray.600">Loading sign in...</Text>
      </VStack>
    </Box>
  ),
  ssr: false
}) as any;

const ButtonComponent = dynamic(() => import('@/components/Buttons/Button'), {
  loading: () => (
    <Box h="40px" w="100%" bg="gray.200" borderRadius="md" />
  ),
  ssr: false
});

const InputComponentControlled = dynamic(() => import('@/components/Inputs/CustomInputFieldControlled'), {
  loading: () => (
    <Box h="60px" w="100%" bg="gray.100" borderRadius="md" />
  ),
  ssr: false
});

const LinearDottedLoadingIndicator = dynamic(() => import('@/app/_components/LinearLoader'), {
  loading: () => (
    <Box 
      minH="100vh" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="xl" color="blue.500" />
        <Text color="gray.600">Loading...</Text>
      </VStack>
    </Box>
  ),
  ssr: false
});

const Link = dynamic(() => import('next/link'), {
  loading: () => <Box h="20px" w="100px" bg="gray.200" borderRadius="sm" />,
  ssr: true
});



const SignIn = () => {
  const { signInWithEmailAndOtp, isLoading } = useEmailWithOTPSignIn(() => {});
  const { self, selfLoading } = useSelf();
  const { replace } = useRouter();
  const { handleRecaptchaChange, recaptchaValue } = useRecaptcha();

  // Theme-aware colors
  const linkColor = useColorModeValue('green.600', 'green.400');
  const textMutedColor = useColorModeValue('gray.600', 'gray.400');

  const schema = yup.object({
    email: yup.string().required('Email is required').email('Please enter a valid email address').label('Email'),
    password: yup
      .string()
      .required('Password is required')
      .min(8, 'Password must be at least 8 characters long')
  });
  const form = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      email: '',
      password: '',
    },
  });
  const [errorMessage, setErrorMessage] = useState<string | undefined>(undefined);
  const [error, setError] = useState<React.ReactNode | null>(null);

  useEffect(() => {
    const url = new URL(window.location.href);
    const message = url.searchParams.get('message');
    if (message) {
      setErrorMessage(message);
    }
    let erTimeout: any = null;
    if (error) {
      erTimeout = setTimeout(() => {
        setError(null);
      }, 1000 * 60 * 5);
    }
    return () => clearTimeout(erTimeout);
  }, [error]);

  const onSubmit = async (data: { email: string; password: string }) => {
    setError(null);
    setErrorMessage(undefined);

    try {
      if (!recaptchaValue) {
        setErrorMessage('Please complete the reCAPTCHA verification');
        return;
      }

      await signInWithEmailAndOtp(data.email, data.password);
    } catch (err: any) {
      console.error('Login error:', err);
      setErrorMessage(err?.message || 'Login failed. Please try again.');
    }
  };

  // Show loading while checking authentication
  if (selfLoading) return <LinearDottedLoadingIndicator />;

  // Redirect if already authenticated
  if (self?.id) {
    replace(routes.app.home);
    return null;
  }

  return (
    <>
      <PageSEO page="auth" noIndex={true} />
      <Box maxW={'100%'} mx="auto" minH="100vh" display="flex" flexDirection="column">
        <Box flex="1">
          <FormProvider {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <AdminAuthScreen
                title={'Welcome to Faisal Ride'}
                subTitle={
                  'Connect with professionals for safe, reliable inter-city carpooling. Save money, meet peers, and travel smarter.'
                }
                cardTitle={'Login'}
                errorMessage={errorMessage}
              >
                <InputComponentControlled name="email" label={'Email'} placeholder={'Email'} />
                <Box m={2} />

                <InputComponentControlled
                  name="password"
                  type="password"
                  label={'Password'}
                  placeholder={'Password'}
                  width="100%"
                  passwordType='signin'
                />
                <HStack justifyContent={'flex-end'}>
                  <Link href={routes.app.resetPasswordEmail} prefetch>
                    <Text color={linkColor} cursor={'pointer'} textAlign={'right'} mt={2}>
                      {'Forgot Password'}?
                    </Text>
                  </Link>
                </HStack>
                <HStack mt={4} justifyContent={'center'}>
                  <RecaptchaV2 handleRecaptchaChange={handleRecaptchaChange} />
                </HStack>
                <Box mt={4} />
                <ButtonComponent
                  className="gradient-btn"
                  w={'100%'}
                  type="submit"
                  isLoading={isLoading}
                  disabled={recaptchaValue === 'false'}
                >
                  Sign in
                </ButtonComponent>
                <HStack mt={8} alignItems={'center'} justifyContent={'center'}>
                  <Text color={textMutedColor}>
                    Don't have an account?{' '}
                  </Text>
                  <Link href={routes.app.register} prefetch>
                    <Text 
                      color={linkColor} 
                      cursor={'pointer'} 
                      fontWeight={'600'}
                      _hover={{ textDecoration: 'underline' }}
                    >
                      Sign up
                    </Text>
                  </Link>
                </HStack>
              </AdminAuthScreen>
            </form>
          </FormProvider>
        </Box>
      </Box>
    </>
  );
};

export default SignIn;
