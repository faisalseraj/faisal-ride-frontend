'use client';

import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { Box, Button, Card, Center, HStack, Spinner, Text, VStack } from '@chakra-ui/react';
import { useParams, useRouter } from 'next/navigation';

import { discardInviteToken } from '@/app/_services/tow-requests.service';
import dynamic from 'next/dynamic';
import { useQuery } from '@tanstack/react-query';

// Dynamic imports for better performance
const Link = dynamic(() => import('next/link'), {
  loading: () => <Box h="40px" w="100px" bg="gray.200" borderRadius="md" />,
  ssr: true
});

export default function TowRequestDiscardPage() {
  const params = useParams() as Record<string, string | undefined>;
  const router = useRouter();
  const token = params?.token as string | undefined;

  const { data, isLoading, error } = useQuery({
    queryKey: ['discard-invite', token],
    queryFn: () => discardInviteToken(token as string),
    enabled: !!token,
    retry: false,
  });

  return (
    <Center minH="100vh" px={4} bg="linear-gradient(43deg, #3b3f4e, #22272e)">
      <Card.Root w="full" maxW="520px" borderRadius="2xl" shadow="xl" bg="white">
        <Card.Body gap="4" p="6" color="gray.700">
          <Card.Title>
            <Text fontSize="xl" fontWeight="bold">
              Tow Request Discard
            </Text>
          </Card.Title>

          {/* Loading */}
          {isLoading && (
            <VStack gap="4" align="center" py="6">
              <Loader2 size={40} className="animate-spin" color="#3182CE" />
              <Text fontSize="md" color="gray.600">
                Please wait — processing your discard request...
              </Text>
            </VStack>
          )}

          {/* Error */}
          {error && (
            <VStack gap="4" align="center" py="6">
              <AlertCircle size={40} color="red" />
              <Text fontWeight="medium" color="red.600" textAlign="center">
                {error.message?.includes('grace period')
                  ? 'The grace period has expired. This transfer has already been auto-approved.'
                  : 'This discard link is invalid or has expired.'}
              </Text>
              <HStack gap="2">
                <Button as={Link} {...{ href: '/', prefetch: true }} variant="outline">
                  Go Back Home
                </Button>
                <Button onClick={() => router.refresh()} colorScheme="red">
                  Try Again
                </Button>
              </HStack>
            </VStack>
          )}

          {/* Success */}
          {data && !isLoading && !error && (
            <VStack gap="4" align="center" py="6">
              <CheckCircle2 size={40} color="green" />
              <Text fontWeight="medium" color="green.600" textAlign="center">
                The tow request has been successfully discarded.
              </Text>
              <Text color="gray.600" fontSize="sm">
                This user will no longer be able to create a tow request for your company.
              </Text>
              <Card.Footer justifyContent="flex-end" gap="2" w="full">
                <Button as={Link} {...{ href: '/', prefetch: true }} colorScheme="blue">
                  Back to Home
                </Button>
              </Card.Footer>
            </VStack>
          )}
        </Card.Body>
      </Card.Root>
    </Center>
  );
}
