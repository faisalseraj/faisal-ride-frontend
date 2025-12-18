'use client';

import { AlertTriangle, ArrowLeft, Home, ShieldX } from 'lucide-react';
import { Box, Card, CardBody, CardHeader, Flex, Heading, Icon, Stack, Text, VStack } from '@chakra-ui/react';
import { Button } from '@/components/ui/button';

import { useRouter } from 'next/navigation';

interface AccessDeniedProps {
  title?: string;
  message?: string;
  showBackButton?: boolean;
  showHomeButton?: boolean;
  onRetry?: () => void;
}

export default function AccessDenied({
  title = 'Access Denied',
  message = 'You do not have permission to access this tow request.',
  showBackButton = true,
  showHomeButton = true,
  onRetry,
}: AccessDeniedProps) {
  const router = useRouter();

  const handleGoBack = () => {
    router.back();
  };

  const handleGoHome = () => {
    router.push('/dashboard');
  };

  return (
    <Box minH="100vh" bg="gray.50" display="flex" alignItems="center" justifyContent="center" p={4}>
      <Card.Root maxW="md" w="full" shadow="xl" borderRadius="2xl" overflow="hidden">
        <CardHeader bg="red.50" borderBottom="1px" borderColor="red.100">
          <Flex align="center" justify="center" direction="column" textAlign="center">
            <Box p={4} borderRadius="full" bg="red.100" mb={4} display="flex" alignItems="center" justifyContent="center">
              <ShieldX size={48} color="#E53E3E" />
            </Box>
            <Heading size="lg" color="red.600" mb={2}>
              {title}
            </Heading>
          </Flex>
        </CardHeader>

        <CardBody p={8}>
          <VStack gap={6} align="stretch">
            <Box textAlign="center">
              <Icon as={AlertTriangle} w={8} h={8} color="orange.400" mb={4} />
              <Text fontSize="lg" color="gray.600" lineHeight="tall">
                {message}
              </Text>
            </Box>

            <Box p={4} bg="blue.50" borderRadius="lg" borderLeft="4px" borderColor="blue.400">
              <Text fontSize="sm" color="blue.700" fontWeight="medium">
                💡 <strong>Need Access?</strong> Contact your administrator or the tow request creator to request permission.
              </Text>
            </Box>

            <Stack direction={{ base: 'column', sm: 'row' }} gap={4} pt={4}>
              {showBackButton && (
                <Button variant="outline" colorPalette="gray" onClick={handleGoBack} flex="1" size="lg">
                  <ArrowLeft size={20} />
                  Go Back
                </Button>
              )}

              {showHomeButton && (
                <Button colorPalette="blue" onClick={handleGoHome} flex="1" size="lg">
                  <Home size={20} />
                  Go to Dashboard
                </Button>
              )}

              {onRetry && (
                <Button variant="ghost" colorPalette="blue" onClick={onRetry} size="lg">
                  Try Again
                </Button>
              )}
            </Stack>
          </VStack>
        </CardBody>
      </Card.Root>
    </Box>
  );
}

// Specialized components for different access scenarios
export const TowRequestAccessDenied = ({ onRetry }: { onRetry?: () => void }) => (
  <AccessDenied
    title="Tow Request Access Denied"
    message="You don't have permission to view this tow request. Only authorized users can access this information."
    onRetry={onRetry}
  />
);

export const UnauthorizedAccess = ({ onRetry }: { onRetry?: () => void }) => (
  <AccessDenied
    title="Unauthorized Access"
    message="Your account doesn't have the necessary permissions to perform this action."
    onRetry={onRetry}
  />
);

export const CompanyAccessDenied = ({ onRetry }: { onRetry?: () => void }) => (
  <AccessDenied
    title="Company Access Restricted"
    message="This tow request belongs to a different company. You can only access requests from your own company."
    onRetry={onRetry}
  />
);
