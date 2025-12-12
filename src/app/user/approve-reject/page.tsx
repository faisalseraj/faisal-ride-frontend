'use client';

import { Box, Spinner, VStack } from '@chakra-ui/react';
import { useParams, useSearchParams } from 'next/navigation';

import dynamic from 'next/dynamic';
import { useColorModeValue } from '@/components/ui/color-mode';

// Dynamic imports for better performance
const PageSEO = dynamic(() => import('@/app/_components/SEO/PageSEO').then(mod => ({ default: mod.PageSEO })), {
  loading: () => null,
  ssr: true
});

const MainLayout = dynamic(() => import('@/app/_layout/layout'), {
  loading: () => (
    <Box 
      minH="100vh" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="xl" color="blue.500" />
        <Box color="gray.600">Loading layout...</Box>
      </VStack>
    </Box>
  ),
  ssr: false
});

const UnApprovedUsers = dynamic(() => import('@/app/_components/Shared/UnApprovedUsersTable').then(mod => ({ default: mod.UnApprovedUsers })), {
  loading: () => (
    <Box 
      minH="400px" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="lg" color="blue.500" />
        <Box color="gray.600">Loading user approval table...</Box>
      </VStack>
    </Box>
  ),
  ssr: false
});

const UserApprovalPage = dynamic(() => import('../../_components/UserApproval/ApproveRejectUser'), {
  loading: () => (
    <Box 
      minH="100vh" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="xl" color="blue.500" />
        <Box color="gray.600">Loading user approval page...</Box>
      </VStack>
    </Box>
  ),
  ssr: false
});

// import PDFDownloadLinkWrapped from "@/app/_components/PDFDownloadWrapper";

// const PDFDownloadLink = dynamic(
//   () => import("@react-pdf/renderer").then((mod) => mod.PDFDownloadLink),
//   { ssr: false }
// );

export default function UserApprovalReject() {
  const params = useSearchParams();
  console.log(params, 'params is here');
  const bgColor = useColorModeValue('gray.50', 'gray.900');

  if (!params.get('uid')) {
    return (
    <>
      <PageSEO page="user" />
      
      <Box bg={bgColor} minH="100vh">
        
        <MainLayout>
          <UnApprovedUsers />
        </MainLayout>
      </Box>
    </>
  );
  }
  return (
    <Box>
      <UserApprovalPage />
    </Box>
  );
}
