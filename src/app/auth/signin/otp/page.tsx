"use client";

import { Box, Spinner, VStack } from "@chakra-ui/react";
import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import dynamic from "next/dynamic";
import { routes } from "@/app/_routes/routes";
import useAutoRedirect from "@/app/_hooks/useAutoRedirect";

// Dynamic imports for better performance
const OTPScreen = dynamic(() => import("@/app/_components/Auth/Otp"), {
  loading: () => (
    <Box 
      minH="100vh" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="xl" color="blue.500" />
        <Box color="gray.600">Loading OTP verification...</Box>
      </VStack>
    </Box>
  ),
  ssr: false
});

const SuspenseLoading = dynamic(() => import("@/app/_components/Shared/Loading").then(mod => ({ default: mod.SuspenseLoading })), {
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

const ConsistentFooter = dynamic(() => import("../../../_components/ConsistentFooter"), {
  loading: () => (
    <Box h="60px" w="100%" bg="gray.100" />
  ),
  ssr: false
});

const OTPPage = () => {
  const router = useRouter();

  return (
    <Suspense fallback={<SuspenseLoading />}>
      <OTPScreenWrapper router={router} />
    </Suspense>
  );
};

const OTPScreenWrapper = ({
  router,
}: {
  router: ReturnType<typeof useRouter>;
}) => {
  const [tokenObj, attemptsObj] = useSearchParams();
  const token = tokenObj?.[1];
  const attempts = attemptsObj?.[1];

  useAutoRedirect(() => {
    router.push(`${routes.admin.login}?message=Otp+expired`);
  }, 5 * 60);

  return (
    <Box maxW={"100%"} mx="auto" minH="100vh" display="flex" flexDirection="column">
      <Box flex="1">
        <OTPScreen token={token} attempts={Number(attempts) - 1} />
      </Box>
    </Box>
  );
};

export default OTPPage;
