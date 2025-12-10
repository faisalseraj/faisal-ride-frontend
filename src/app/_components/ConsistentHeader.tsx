'use client';

import { Box, Container, HStack, Heading, IconButton, Spinner, Text, useBreakpointValue } from '@chakra-ui/react';
import { Fragment, Suspense, useMemo } from 'react';
import { useColorMode, useColorModeValue } from '@/components/ui/color-mode';

import { ActiveTowRequestAlert } from './Shared/ActiveTowRequestAlert';
import { EmailVerificationBanner } from './Shared/EmailVerificationBanner';
// Import icons separately since they can't be dynamically imported
import { Menu } from 'lucide-react';
import { PendingTowInviteAlert } from './Shared/PendingTowInviteAlert';
import { PhoneVerificationBanner } from './Shared/PhoneVerificationBanner';
import { SubscriptionHeaderAlert } from './Shared/SubscriptionHeaderAlert';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useSelf } from '../_hooks/useSelf';

// Dynamic imports for better performance
const ChatIcon = dynamic(() => import('./Shared/ChatIcon'), {
  loading: () => (
    <Box w="32px" h="32px" bg="gray.200" borderRadius="md" />
  ),
  ssr: false
});

const ThemeToggle = dynamic(() => import('./ThemeToggle').then(mod => ({ default: mod.ThemeToggle })), {
  loading: () => (
    <Box w="32px" h="32px" bg="gray.200" borderRadius="md" />
  ),
  ssr: false
});


interface ConsistentHeaderProps {
  onMenuToggle?: () => void;
  showMenuButton?: boolean;
  children?: React.ReactNode;
}

// Page title mapping based on current route
const getPageTitle = (pathname: string): string => {
  const pathSegments = pathname.split('/').filter(Boolean);

  // Handle root path
  if (pathname === '/') {
    return 'Hits Towing Manager';
  }

  // Handle specific routes
  const routeMap: Record<string, string> = {
    dashboard: 'Dashboard',
    profile: 'Profile',
    'tow-requests': 'Tow Requests',
    'my-bookings': 'My Bookings',
    companies: 'Companies',
    jurisdictions: 'Jurisdictions',
    'system-settings': 'System Settings',
    'check-license': 'Check License',
    chat: 'Chat',
    notifications: 'Notifications',
    'all-admins': 'All Admins',
    'promote-demote': 'Promote/Demote',
    renter: 'Renters',
    'list-apartments': 'Apartments',
    log: 'Logs',
    'my-tow-company': 'My Tow Company',
    'tow-invite': 'Tow Invitations',
    user: 'User Management',
    'theme-demo': 'Theme Demo',
    'enhanced-logs': 'Logs',
  };

  // Check for exact matches first
  if (routeMap[pathSegments[0]]) {
    return routeMap[pathSegments[0]];
  }

  // Handle nested routes
  if (pathSegments.length > 1) {
    const parentRoute = pathSegments[0];
    const subRoute = pathSegments[1];

    // Handle specific nested routes
    if (parentRoute === 'companies' && subRoute === 'companies') {
      return 'Companies Management';
    }
    if (parentRoute === 'user' && subRoute === 'approve-reject') {
      return 'Approve/Reject Users';
    }
    if (parentRoute === 'tow-requests' && pathSegments.length > 2) {
      return 'Tow Request Details';
    }
  }

  // Fallback: capitalize first segment
  return pathSegments[0] ? pathSegments[0].charAt(0).toUpperCase() + pathSegments[0].slice(1).replace(/-/g, ' ') : 'Page';
};

// Page description mapping
const getPageDescription = (pathname: string): string => {
  const pathSegments = pathname.split('/').filter(Boolean);

  const descriptionMap: Record<string, string> = {
    dashboard: 'Overview of your parking management system',
    profile: 'Manage your account settings and preferences',
    'tow-requests': 'View and manage your tow requests',
    'my-bookings': 'View and manage your parking bookings',
    companies: 'Manage companies and their employees',
    jurisdictions: 'Manage jurisdiction definitions and fees',
    'system-settings': 'Configure system-wide settings',
    'check-license': 'Verify license plate information',
    chat: 'Communicate with other users',
    notifications: 'View your notifications',
    'all-admins': 'Manage system administrators',
    'promote-demote': 'Promote or demote user roles',
    renter: 'Manage renters and their information',
    'list-apartments': 'View and manage apartment listings',
    log: 'View system logs and activity',
    'my-tow-company': 'Manage your tow company details',
    'tow-invite': 'Manage tow company invitations',
    user: 'User management and administration',
    'theme-demo': 'Preview different theme options',
    'enhanced-logs': 'View enhanced logs',
  };

  if (pathSegments.length > 0 && descriptionMap[pathSegments[0]]) {
    return descriptionMap[pathSegments[0]];
  }

  return 'Manage your parking operations efficiently';
};

export const ConsistentHeader = ({ onMenuToggle, showMenuButton = false, children }: ConsistentHeaderProps) => {
  const isMobile = useBreakpointValue({ base: true, md: false });
  const pathname = usePathname();
  const { self } = useSelf();
  const { colorMode } = useColorMode();

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const titleColor = useColorModeValue('gray.900', 'gray.100');
  const subtitleColor = useColorModeValue('gray.600', 'gray.400');
  const mobileHeaderBg = useColorModeValue('blue.50', 'gray.800');
  const iconButtonBg = useColorModeValue('white', 'gray.700');
  const iconButtonBorder = useColorModeValue('gray.300', 'gray.600');
  const iconButtonColor = useColorModeValue('gray.700', 'gray.200');
  const iconButtonHoverBg = useColorModeValue('gray.50', 'gray.600');
  const iconButtonHoverBorder = useColorModeValue('gray.400', 'gray.500');
  const iconButtonActiveBg = useColorModeValue('gray.100', 'gray.500');

  // Show user type and status info
  const getUserTypeInfo = useMemo(() => {
    if (!self?.userType) return '';

    const userType = self.userType.replace(/-/g, ' ');
    let statusInfo = '';

    if (self.userType === 'admin' && self.isSuperAdmin) {
      statusInfo = ' (Super Admin)';
    } else if (self.userType === 'parking-spaces-provider-owner') {
      statusInfo = self.isPaidParkingSpaceProvider ? ' (Paid)' : ' (Unpaid)';
    }

    return `${userType}${statusInfo}`;
  }, [self?.userType, self?.isSuperAdmin, self?.isPaidParkingSpaceProvider]);

  // Memoize page title and description to prevent recalculation
  const pageInfo = useMemo(
    () => ({
      title: getPageTitle(pathname),
      description: getPageDescription(pathname),
    }),
    [pathname]
  );

  return (
    <Fragment>
      <Box 
        as="header" 
        bg={isMobile ? mobileHeaderBg : bgColor}
        borderBottomWidth="1px"
        borderBottomColor={borderColor}
        display={isMobile && !showMenuButton ? 'none' : 'block'}
        shadow="sm"
        w="100%"
        position="relative"
        zIndex={1}
      >
        <Container maxW="7xl" py={isMobile ? 2 : 4}>
          <HStack gap={4} align="center" justify="space-between">
            {/* Left side - Menu button (mobile) or title */}
            <HStack gap={3} align="center">
              {isMobile && showMenuButton && (
                <IconButton
                  aria-label="Open menu"
                  variant="outline"
                  bg={iconButtonBg}
                  borderColor={iconButtonBorder}
                  color={iconButtonColor}
                  _hover={{
                    bg: iconButtonHoverBg,
                    borderColor: iconButtonHoverBorder,
                  }}
                  _active={{
                    bg: iconButtonActiveBg,
                  }}
                  onClick={onMenuToggle}
                  size="sm"
                >
                  <Menu />
                </IconButton>
              )}

              <Box>
                <Heading size={isMobile ? 'md' : 'lg'} color={titleColor} fontWeight="bold" textTransform="capitalize">
                  {pageInfo.title}
                </Heading>

                {/* Show user type info on mobile */}
                {isMobile && self?.userType && (
                  <Text fontSize="xs" color={subtitleColor} textTransform="capitalize">
                    {getUserTypeInfo}
                  </Text>
                )}

                {/* Show description on desktop */}
                {!isMobile && (
                  <Text fontSize="sm" color={subtitleColor} mt={1}>
                    {pageInfo.description}
                  </Text>
                )}
              </Box>
            </HStack>

            {/* Right side - Actions and theme toggle */}
            <HStack gap={3} align="center" justify="flex-end">
              {children}
              <ChatIcon size="md" />
              <ThemeToggle size="md" />
            </HStack>
          </HStack>
        </Container>
        <Suspense fallback={null}>
          <EmailVerificationBanner />
          <PhoneVerificationBanner />
          <SubscriptionHeaderAlert />
          <PendingTowInviteAlert />
          <ActiveTowRequestAlert />
        </Suspense>
      </Box>
    </Fragment>
  );
};
