'use client';

import { Box, Heading, Spinner, Text, VStack } from '@chakra-ui/react';

import dynamic from 'next/dynamic';
import { useSelf } from '@/app/_hooks/useSelf';

// Dynamic imports for dashboard components - Faisal Ride refactor
// Only AdminDashboard is actively used, others show "Coming Soon"
const AdminDashboard = dynamic(() => import('./AdminDashboard').then(mod => ({ default: mod.AdminDashboard })), {
  loading: () => (
    <Box p={8} display="flex" alignItems="center" justifyContent="center" minH="calc(100vh - 80px)">
      <Box textAlign="center">
        <Spinner size="lg" color="blue.500" mb={4} />
        <Text color="gray.600">Loading admin dashboard...</Text>
      </Box>
    </Box>
  ),
  ssr: false
});

// Coming Soon placeholder for non-admin dashboards
const ComingSoonDashboard = ({ userType }: { userType: string }) => (
  <Box 
    p={8} 
    display="flex" 
    alignItems="center" 
    justifyContent="center" 
    minH="calc(100vh - 80px)"
    bg="gray.50"
  >
    <VStack gap={6} textAlign="center" maxW="md">
      <Box 
        w="120px" 
        h="120px" 
        borderRadius="full" 
        bg="linear-gradient(135deg, #2C3E4C 0%, #00796B 100%)"
        display="flex"
        alignItems="center"
        justifyContent="center"
      >
        <Text fontSize="4xl">🚗</Text>
      </Box>
      <Heading size="lg" color="gray.800">Coming Soon</Heading>
      <Text color="gray.600" fontSize="md">
        The {userType.replace(/-/g, ' ')} dashboard is being developed for Faisal Ride.
      </Text>
      <Text color="gray.500" fontSize="sm">
        Your journey, shared smartly.
      </Text>
    </VStack>
  </Box>
);

// Legacy dashboard imports - archived, using ComingSoonDashboard instead
// These are kept for reference but route to ComingSoonDashboard
const ApartmentComplexOwnerDashboard = ComingSoonDashboard;
const ManagerDashboard = ({ userType }: { userType: string }) => <ComingSoonDashboard userType={userType} />;
const ParkingSpaceProviderDashboard = ComingSoonDashboard;
const RenterDashboard = ComingSoonDashboard;
const TowCompanyEmployeeDashboard = ComingSoonDashboard;
const TowCompanyOwnerDashboard = ComingSoonDashboard;
const TowRequesterDashboard = ComingSoonDashboard;

export const DashboardRouter = () => {
  const { self, selfLoading } = useSelf();

  // Route to appropriate dashboard based on user type - AFTER all hooks
  if (selfLoading) {
    return (
      <Box p={8} display="flex" alignItems="center" justifyContent="center" minH="calc(100vh - 80px)">
        <Box textAlign="center">
          <Spinner size="xl" color="blue.500" mb={4} />
          <Text color="gray.600">Loading dashboard...</Text>
        </Box>
      </Box>
    );
  }

  if (!self) {
    return (
      <Box p={8} display="flex" alignItems="center" justifyContent="center" minH="calc(100vh - 80px)">
        <Text color="red.500" fontSize="lg">Unable to load user information</Text>
      </Box>
    );
  }

  // Faisal Ride - Only admin dashboard is fully implemented
  // Other user types see "Coming Soon" placeholder
  switch (self.userType) {
    case 'admin':
      return <AdminDashboard />;
    
    // All other user types show Coming Soon dashboard
    case 'apartment-complex-owner':
    case 'tow-company-owner':
    case 'tow-company-employee':
    case 'apartment-complex-employee':
    case 'tow-company-manager':
    case 'apartment-complex-manager':
    case 'renter':
    case 'parking-spaces-provider-owner':
    case 'parking-spaces-provider-manager':
    case 'parking-spaces-provider-employee':
    case 'tow-requester':
      return <ComingSoonDashboard userType={self.userType} />;
    
    default:
      return <ComingSoonDashboard userType={self.userType || 'user'} />;
  }
};

// Export individual dashboard components for direct use if needed
export {
  AdminDashboard,
  ApartmentComplexOwnerDashboard,
  TowCompanyOwnerDashboard,
  TowCompanyEmployeeDashboard,
  TowRequesterDashboard,
  RenterDashboard,
  ParkingSpaceProviderDashboard,
  ManagerDashboard,
};
