"use client";

import * as yup from "yup";

import { Box, HStack, Spinner, VStack } from "@chakra-ui/react";
import { FormProvider, useForm } from "react-hook-form";
import React, { useEffect, useMemo, useState } from "react";

import dynamic from "next/dynamic";
import { routes } from "@/app/_routes/routes";
import { toaster } from "@/components/ui/toaster";
import { useEmailWithOTPSignIn } from "@/app/_hooks/useEmailWithOTPSignin";
// Import hooks separately since they can't be dynamically imported
import { useRecaptcha } from "@/app/_components/RecaptchaV2";
import { useRouter } from "next/navigation";
import { useSelf } from "@/app/_hooks/useSelf";
import { yupResolver } from "@hookform/resolvers/yup";

// Dynamic imports for better performance
const RecaptchaV2 = dynamic(() => import("@/app/_components/RecaptchaV2").then(mod => ({ 
  default: mod.RecaptchaV2
})), {
  loading: () => (
    <Box p={4} display="flex" alignItems="center" justifyContent="center">
      <Spinner size="sm" color="blue.500" />
    </Box>
  ),
  ssr: false
});

const AdminAuthScreen = dynamic(() => import("@/app/_components/Signin/CentralizedSignIn").then(mod => ({ default: mod.AdminAuthScreen })), {
  loading: () => (
    <Box 
      minH="100vh" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="xl" color="blue.500" />
        <Box color="gray.600">Loading registration...</Box>
      </VStack>
    </Box>
  ),
  ssr: false
}) as any;

const ButtonComponent = dynamic(() => import("@/components/Buttons/Button"), {
  loading: () => (
    <Box h="40px" w="100%" bg="gray.200" borderRadius="md" />
  ),
  ssr: false
});

const InputComponentControlled = dynamic(() => import("@/components/Inputs/CustomInputFieldControlled"), {
  loading: () => (
    <Box h="60px" w="100%" bg="gray.100" borderRadius="md" />
  ),
  ssr: false
});

const LinearDottedLoadingIndicator = dynamic(() => import("@/app/_components/Shared/LinearDottedLoader"), {
  loading: () => (
    <Box 
      minH="100vh" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="xl" color="blue.500" />
        <Box color="gray.600">Loading...</Box>
      </VStack>
    </Box>
  ),
  ssr: false
});

const ConsistentFooter = dynamic(() => import("../../_components/ConsistentFooter"), {
  loading: () => (
    <Box h="60px" w="100%" bg="gray.100" />
  ),
  ssr: false
});


const SignUp = () => {
  const { register } = useEmailWithOTPSignIn(() => {});
  const { self, selfLoading } = useSelf();
  const { replace } = useRouter();
  const { handleRecaptchaChange, recaptchaValue } = useRecaptcha();
  const schema = yup.object({
    email: yup
      .string()
      .required("Please enter your email address")
      .email("Please enter a valid email address")
      .label("Email"),
    password: yup
      .string()
      .required("Please enter your password")
      .min(8, "Password must contain at least 8 characters")
      .matches(/^(?=.*[a-z])(?=.*[A-Z]).*$/, {
        message:
          "Password must contain at least 1 uppercase letter, 1 lowercase letter, and 1 number",
      }),
    confirmPassword: yup
      .string()
      .required("Please enter your confirm password")
      .min(8, "Password must contain at least 8 characters")
      .matches(/^(?=.*[a-z])(?=.*[A-Z]).*$/, {
        message:
          "Password must contain at least 1 uppercase letter, 1 lowercase letter, and 1 number",
      }),
    firstName: yup.string().required("Please enter your first name"),
    lastName: yup.string().required("Please enter your last name"),
  });
  const form = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
      firstName: "",
      lastName: "",
    },
  });
  const [errorMessage, setErrorMessage] = useState<string | undefined>(
    undefined
  );
  const [error, setError] = useState<React.ReactNode | null>(null);

  useEffect(() => {
    let erTimeout: any = null;
    if (error) {
      erTimeout = setTimeout(() => {
        setError(null);
      }, 1000 * 60 * 5);
    }
    return () => clearTimeout(erTimeout);
  }, [error]);

  const onSubmit = async () => {
    setError(null);
    // queryClient.setQueryData(['hasAlreadyBeenShown'], true);

    try {
      if (recaptchaValue) {
        const { email, password, firstName, lastName } = form.getValues();
        const errors = Object.keys(form.getValues()).filter(
          (item) => !form.getValues(item as any)
        );
        errors?.map((item) =>
          toaster.create({
            description: `${item} is required`,
            type: "error",
            duration: 10000,
          })
        );
        if (errors?.length === 0) {
          const res = await register({
            email,
            password,
            firstName,
            lastName,
            userType: "client",
          });
        }
      }
    } catch (err) {
      console.log(err);
    }
  };

  const isPasswordMismatch = useMemo(() => {
    const { password, confirmPassword } = form.getValues();
    if (password && confirmPassword) {
      return password !== confirmPassword;
    }
    return false;
  }, [form.watch()]);

  if (selfLoading) return <LinearDottedLoadingIndicator />
  if (self?.id || self?.id) {
    replace(routes.app.home);
  }

  return (
    <Box maxW={"100%"} mx="auto" minH="100vh" display="flex" flexDirection="column">
      <Box flex="1">
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <AdminAuthScreen
              title={"Memporal Registration"}
              subTitle={"Join the Memporal community and get access to multiple AI platforms"}
              cardTitle={"Create an account"}
              errorMessage={errorMessage}
            >
              <HStack flexDirection={{md:'row', base: 'column'}}>
                <InputComponentControlled
                  name="firstName"
                  label={"First Name"}
                  placeholder={"Enter your first name"}
                />

                <InputComponentControlled
                  name="lastName"
                  label={"Last Name"}
                  placeholder={"Enter your last name"}
                />
              </HStack>
              <Box m={2} />

              <InputComponentControlled
                name="email"
                label={"Email"}
                placeholder={"Enter your email"}
              />
              <Box m={2} />

              <InputComponentControlled
                name="password"
                type="password"
                label={"Password"}
                placeholder={"Enter your password"}
                width="100%"
              />

              <Box m={2} />

              <InputComponentControlled
                name="confirmPassword"
                type="password"
                label={"Confirm Password"}
                placeholder={"Confirm your password"}
                width="100%"
                errorText={
                  isPasswordMismatch
                    ? "Password doesn't match"
                    : form.formState.errors.confirmPassword?.message
                }
              />

              <HStack mt={4} justifyContent={"center"}>
                <RecaptchaV2 handleRecaptchaChange={handleRecaptchaChange} />
              </HStack>
              <Box mt={4} />
              <ButtonComponent
                className="gradient-btn"
                // maxW={{ base: '100%', md: 290 }}
                w={"100%"}
                type="submit"
                // loading={form.formState.isSubmitting}
                disabled={!recaptchaValue || isPasswordMismatch}
              >
                Sign Up
              </ButtonComponent>
            </AdminAuthScreen>
            {/* {error ? (
                <Alert mt={4} status="error" width={'350px'}>
                  <AlertIcon />
                  {error}
                </Alert>
              ) : null} */}
          </form>
        </FormProvider>
      </Box>
    </Box>
  );
};

export default SignUp;
