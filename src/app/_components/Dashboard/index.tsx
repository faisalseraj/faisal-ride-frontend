'use client';

import { Box, Spinner, Text } from '@chakra-ui/react';

import dynamic from 'next/dynamic';
import { useSelf } from '@/app/_hooks/useSelf';

// Dynamic imports for all dashboard components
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

const ApartmentComplexOwnerDashboard = dynamic(() => import('./ApartmentComplexOwnerDashboard').then(mod => ({ default: mod.ApartmentComplexOwnerDashboard })), {
  loading: () => (
    <Box p={8} display="flex" alignItems="center" justifyContent="center" minH="calc(100vh - 80px)">
      <Box textAlign="center">
        <Spinner size="lg" color="blue.500" mb={4} />
        <Text color="gray.600">Loading apartment complex dashboard...</Text>
      </Box>
    </Box>
  ),
  ssr: false
});

const ManagerDashboard = dynamic(() => import('./ManagerDashboard').then(mod => ({ default: mod.ManagerDashboard })), {
  loading: () => (
    <Box p={8} display="flex" alignItems="center" justifyContent="center" minH="calc(100vh - 80px)">
      <Box textAlign="center">
        <Spinner size="lg" color="blue.500" mb={4} />
        <Text color="gray.600">Loading manager dashboard...</Text>
      </Box>
    </Box>
  ),
  ssr: false
});

const ParkingSpaceProviderDashboard = dynamic(() => import('./ParkingSpaceProviderDashboard').then(mod => ({ default: mod.ParkingSpaceProviderDashboard })), {
  loading: () => (
    <Box p={8} display="flex" alignItems="center" justifyContent="center" minH="calc(100vh - 80px)">
      <Box textAlign="center">
        <Spinner size="lg" color="blue.500" mb={4} />
        <Text color="gray.600">Loading parking provider dashboard...</Text>
      </Box>
    </Box>
  ),
  ssr: false
});

const RenterDashboard = dynamic(() => import('./RenterDashboard').then(mod => ({ default: mod.RenterDashboard })), {
  loading: () => (
    <Box p={8} display="flex" alignItems="center" justifyContent="center" minH="calc(100vh - 80px)">
      <Box textAlign="center">
        <Spinner size="lg" color="blue.500" mb={4} />
        <Text color="gray.600">Loading renter dashboard...</Text>
      </Box>
    </Box>
  ),
  ssr: false
});

const TowCompanyEmployeeDashboard = dynamic(() => import('./TowCompanyEmployeeDashboard').then(mod => ({ default: mod.TowCompanyEmployeeDashboard })), {
  loading: () => (
    <Box p={8} display="flex" alignItems="center" justifyContent="center" minH="calc(100vh - 80px)">
      <Box textAlign="center">
        <Spinner size="lg" color="blue.500" mb={4} />
        <Text color="gray.600">Loading tow company employee dashboard...</Text>
      </Box>
    </Box>
  ),
  ssr: false
});

const TowCompanyOwnerDashboard = dynamic(() => import('./TowCompanyOwnerDashboard').then(mod => ({ default: mod.TowCompanyOwnerDashboard })), {
  loading: () => (
    <Box p={8} display="flex" alignItems="center" justifyContent="center" minH="calc(100vh - 80px)">
      <Box textAlign="center">
        <Spinner size="lg" color="blue.500" mb={4} />
        <Text color="gray.600">Loading tow company dashboard...</Text>
      </Box>
    </Box>
  ),
  ssr: false
});

const TowRequesterDashboard = dynamic(() => import('./TowRequesterDashboard').then(mod => ({ default: mod.TowRequesterDashboard })), {
  loading: () => (
    <Box p={8} display="flex" alignItems="center" justifyContent="center" minH="calc(100vh - 80px)">
      <Box textAlign="center">
        <Spinner size="lg" color="blue.500" mb={4} />
        <Text color="gray.600">Loading tow requester dashboard...</Text>
      </Box>
    </Box>
  ),
  ssr: false
});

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

  switch (self.userType) {
    case 'admin':
      return <AdminDashboard />;
    
    case 'apartment-complex-owner':
      return <ApartmentComplexOwnerDashboard />;
    
    case 'tow-company-owner':
      return <TowCompanyOwnerDashboard />;
    
    case 'tow-company-employee':
      return <TowCompanyEmployeeDashboard />;
    
    case 'apartment-complex-employee':
      return <ManagerDashboard userType="apartment-complex-manager" />;
    
    case 'tow-company-manager':
      return <ManagerDashboard userType="tow-company-manager" />;
    
    case 'apartment-complex-manager':
      return <ManagerDashboard userType="apartment-complex-manager" />;
    
    case 'renter':
      return <RenterDashboard />;
    
    case 'parking-spaces-provider-owner':
      return <ParkingSpaceProviderDashboard />;
    
    case 'parking-spaces-provider-manager':
      return <ManagerDashboard userType="parking-spaces-provider-manager" />;
    
    case 'parking-spaces-provider-employee':
        return <ManagerDashboard userType="parking-spaces-provider-manager" />;
    case 'tow-requester':
      return <TowRequesterDashboard />;
    default:
      return (
        <Box p={8} display="flex" alignItems="center" justifyContent="center" minH="calc(100vh - 80px)">
          <Text color="red.500" fontSize="lg">
            Unknown user type: {self.userType}
          </Text>
        </Box>
      );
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
