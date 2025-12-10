'use client';

import { AlertCircle, CheckCircle2, Clock, Loader2 } from 'lucide-react';
import { Box, Button, Card, Center, HStack, Progress, Spinner, Text, VStack } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

import { BeatLoader } from 'react-spinners';
import dynamic from 'next/dynamic';
import { useQuery } from '@tanstack/react-query';
import { useSignIn } from '@/app/_hooks/useSignIn';
import { validateInviteToken } from '@/app/_services/tow-requests.service';

// Dynamic imports for better performance
const Link = dynamic(() => import('next/link'), {
  loading: () => <Box h="40px" w="100px" bg="gray.200" borderRadius="md" />,
  ssr: true
});

export default function TowRequestInvitePage() {
  const params = useParams() as Record<string, string | undefined>;
  const router = useRouter();
  const token = params?.token as string | undefined;
  const { setTokensInCookieOnly } = useSignIn();
  const [remaining, setRemaining] = useState<number | null>(null);
  const [isRedirecting, setIsRedirecting] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ['invite-validation', token],
    queryFn: () => validateInviteToken(token as string),
    enabled: !!token,
    retry: false,
  });

  useEffect(() => {
    if (remaining && remaining > 0) {
      const timer = setInterval(() => {
        setRemaining((prev) => (prev ? prev - 1 : 0));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [remaining]);

  useEffect(() => {
    if (data?.redirectLink && !isRedirecting) {
      setIsRedirecting(true);
      setTokensInCookieOnly(data);
    }
  }, [data, setTokensInCookieOnly, isRedirecting]);

  // Separate effect for redirect to avoid cleanup issues
  useEffect(() => {
    if (isRedirecting && data?.redirectLink) {
      const t = setTimeout(() => {
        router.push(data.redirectLink);
      }, 1500);
      return () => clearTimeout(t);
    }
  }, [isRedirecting, data?.redirectLink, router]);

  return (
    <Center minH="100vh" px={4} bg="linear-gradient(43deg, #3b3f4e, #22272e)">
      <Card.Root w="full" maxW="520px" borderRadius="2xl" shadow="xl" bg="white">
        <Card.Body gap="4" p="6" color="gray.700">
          <Card.Title>
            <Text fontSize="xl" fontWeight="bold">
              Tow Request Invitation
            </Text>
          </Card.Title>
          
          {/* Loading - Validating token */}
          {isLoading && !isRedirecting && (
            <VStack gap="4" align="center" py="6">
              <Spinner size="xl" color="blue.500" borderWidth="4px" />
              <Text fontSize="md" color="gray.600" textAlign="center">
                Please wait — validating your invitation link...
              </Text>
            </VStack>
          )}

          {/* Success - Token validated, redirecting */}
          {!isLoading && !error && data?.redirectLink && (
            <VStack gap="4" align="center" py="6">
              <Box 
                bg="green.100" 
                p={4} 
                borderRadius="full"
                animation="pulse 1.5s ease-in-out infinite"
              >
                <CheckCircle2 size={48} color="#38A169" />
              </Box>
              <VStack gap={2}>
                <Text fontSize="lg" fontWeight="bold" color="green.600" textAlign="center">
                  🎉 Invitation Accepted!
                </Text>
                <Text fontSize="md" color="gray.600" textAlign="center">
                  Your invitation has been successfully verified.
                </Text>
                <Text fontSize="sm" color="gray.500" textAlign="center">
                  Redirecting you to the main page...
                </Text>
              </VStack>
              <HStack gap={2} mt={2}>
                <Spinner size="sm" color="blue.500" />
                <Text fontSize="sm" color="blue.600" fontWeight="medium">
                  Please wait...
                </Text>
              </HStack>
            </VStack>
          )}

          {/* Error */}
          {error && (
            <VStack gap="4" align="center" py="6">
              <Box bg="red.100" p={4} borderRadius="full">
                <AlertCircle size={48} color="#E53E3E" />
              </Box>
              <VStack gap={2}>
                <Text fontSize="lg" fontWeight="bold" color="red.600" textAlign="center">
                  Invalid Invitation
                </Text>
                <Text fontSize="md" color="gray.600" textAlign="center">
                  This invite link is invalid, expired, or could not be verified.
                </Text>
              </VStack>
              <HStack gap="2" mt={2}>
                <Button as={Link} {...{ href: '/', prefetch: true }} variant="outline">
                  Go Back Home
                </Button>
                <Button onClick={() => router.refresh()} colorScheme="red">
                  Try Again
                </Button>
              </HStack>
            </VStack>
          )}
        </Card.Body>
      </Card.Root>
    </Center>
  );
}
