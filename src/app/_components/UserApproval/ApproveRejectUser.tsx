'use client';

import { Box, Center, Flex, Heading, Icon, Progress, Stack, Text } from '@chakra-ui/react';
import { CheckCircle, XCircle } from 'lucide-react';
import { useApproveRejectUser, useGetNewUser } from '@/app/_hooks/useNewUser';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import ButtonComponent from '@/components/Buttons/Button';
import InputComponent from '@/components/Inputs/CustomInputField';
import Link from 'next/link';
import { useColorModeValue } from '@/components/ui/color-mode';

export default function UserApprovalPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const { newUser, newUserLoading } = useGetNewUser();
  const [comments, setComments] = useState('');
  const [redirectCount, setRedirectCount] = useState(-1);
  const { approveRejectNewUser, isLoading } = useApproveRejectUser(setRedirectCount);
  
  const userId = searchParams.get('uid');
  const status = searchParams.get('status');
  const textColor = useColorModeValue('black', 'white');

  const handleDecision = (decision: 'approved' | 'rejected') => {
    approveRejectNewUser({
      uid: userId as any,
      status: decision,
      comments,
    });
  };

  useEffect(() => {
    if (redirectCount > 0) {
      const timer = setInterval(() => {
        setRedirectCount(redirectCount - 1);
      }, 1000);
      return () => clearInterval(timer);
    } else if (redirectCount === 0) {
      router.push('/');
    }
  }, [redirectCount, router]);

  return newUserLoading ? (
    <Center
      w={'100vw'}
      h="100vh"
      style={{
        backgroundColor: 'rgba(128, 128, 128, 0.6)', // light gray foreground
        padding: '16px',
        borderRadius: '8px',
        zIndex: 9999,
        pointerEvents: 'none',
        position: 'absolute',
      }}
    >
      <Progress.Root maxW="240px" w={'240px'} value={null}>
        <Progress.Track>
          <Progress.Range />
        </Progress.Track>
      </Progress.Root>
    </Center>
  ) : (
    <Flex minH="100vh" align="center" justify="center" bg="linear-gradient(43deg, #3b3f4e, #22272e)" px={4}>
      <Box bg={'gray.800'} rounded="2xl" shadow="2xl" p={8} maxW="xl" textAlign="center" color={textColor}>
        {newUser?.id ? (
          <>
            {redirectCount > 0 ? (
              <>
                <Center>
                  <Icon w={12} h={12} color={status === 'rejected' ? 'red.500' : 'green.500'}>
                    <CheckCircle />
                  </Icon>
                </Center>
                <Heading mt={4} fontSize="2xl">
                  {status === 'rejected' ? 'User has been rejected successfully' : 'User has been approved successfully'}
                </Heading>
                <Text mt={3}>
                  <strong>Name:</strong> {newUser.fullName}
                  <br />
                  <strong>Email:</strong> {newUser.email}
                </Text>

                <Text mt={2} fontSize="sm">
                  Redirecting in {redirectCount} seconds
                </Text>
              </>
            ) : (
              <>
                <Center>
                  <Icon w={12} h={12} color={status === 'rejected' ? 'red.500' : 'green.500'}>
                    <CheckCircle />
                  </Icon>
                </Center>
                <Heading mt={4} fontSize="2xl">
                  {status === 'rejected' ? 'Reject User Request' : 'Approve User Request'}
                </Heading>
                <Text mt={3}>
                  <strong>Name:</strong> {newUser.fullName}
                  <br />
                  <strong>Email:</strong> {newUser.email}
                </Text>
                <InputComponent
                  color={'black'}
                  label="Comments"
                  type="textarea"
                  placeholder="Enter comments"
                  onChange={(e) => setComments(e.target.value)}
                />
                <Stack direction="row" gap={4} justify="center" mt={6}>
                  <ButtonComponent
                    isLoading={isLoading}
                    bg={status === 'rejected' ? 'red.500' : 'green.500 !important'}
                    onClick={() => handleDecision(status === 'rejected' ? 'rejected' : 'approved')}
                  >
                    {status === 'rejected' ? 'Reject' : 'Approve'}
                  </ButtonComponent>
                </Stack>
              </>
            )}
          </>
        ) : (
          <>
            <Center>
              <Icon w={12} h={12} color="red.500">
                <XCircle />
              </Icon>
            </Center>
            <Heading mt={4} fontSize="2xl">
              User Not Found
            </Heading>
            <Text my={6}>
              The user you're trying to approve does not exist or has been Approved or Rejected by other Admin.
            </Text>
            <ButtonComponent as={Link} {...{ href: '/', prefetch: true }}>Redirect to dashboard</ButtonComponent>
          </>
        )}
      </Box>
    </Flex>
  );
}