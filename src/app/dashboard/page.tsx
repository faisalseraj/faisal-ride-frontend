'use client';

import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from 'chart.js';
import { Box, Spinner, VStack } from '@chakra-ui/react';

import dynamic from 'next/dynamic';
import { useEffect } from 'react';

// Dynamic imports for better performance
const PageSEO = dynamic(() => import('../_components/SEO/PageSEO').then(mod => ({ default: mod.PageSEO })), {
  loading: () => null, // SEO component doesn't need loading state
  ssr: true // SEO should be server-side rendered
});

const DashboardRouter = dynamic(() => import('../_components/Dashboard').then(mod => ({ default: mod.DashboardRouter })), {
  loading: () => (
    <Box 
      minH="calc(100vh - 80px)" 
      display="flex" 
      alignItems="center" 
      justifyContent="center"
    >
      <VStack gap={4}>
        <Spinner size="xl" color="blue.500" />
        <Box fontSize="sm" color="gray.600">Loading dashboard...</Box>
      </VStack>
    </Box>
  ),
  ssr: false
});

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

export default function Dashboard() {
  return (
    <>
      <PageSEO page="dashboard" noIndex={true} />
      <DashboardRouter />
    </>
  );
}
