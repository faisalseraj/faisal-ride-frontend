'use client';

import { Box, Flex, useBreakpointValue } from '@chakra-ui/react';
import { Suspense, lazy, useEffect, useRef, useState } from 'react';

import { useColorModeValue } from '@/components/ui/color-mode';

// Removed: tow request hooks - parking/towing specific

// Dynamic imports for better code splitting
const ConsistentFooter = lazy(() => import('../_components/ConsistentFooter'));
const ConsistentHeader = lazy(() =>
  import('../_components/ConsistentHeader').then((module) => ({ default: module.ConsistentHeader }))
);
const QrScanner = lazy(() => import('../_components/Shared/QrScanner'));
const Sidebar = lazy(() => import('./Menu'));
const DraftTripHandler = lazy(() => import('../_components/Trips/DraftTripHandler').then((module) => ({ default: module.DraftTripHandler })));
// Commented out - subscription not needed for now
// const SubscriptionRequiredModal = lazy(() =>
//   import('../_components/SubscriptionRequiredModal').then((module) => ({ default: module.SubscriptionRequiredModal }))
// );

const MainLayout = ({ children }: any) => {
  // Removed: tow request socket hooks - parking/towing specific
  // useSubscriptionGuard(); // Add subscription guard
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [headerHeight, setHeaderHeight] = useState(80); // Default height
  const headerRef = useRef<HTMLDivElement>(null);

  // Responsive breakpoint detection
  const isMobile = useBreakpointValue({ base: true, md: false });

  // Theme-aware colors using useColorModeValue
  const sidebarBg = useColorModeValue('gray.100', 'gray.700');
  const mainContentBg = useColorModeValue('gray.50', 'gray.800');
  const headerBg = useColorModeValue('white', 'gray.900');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const footerBg = useColorModeValue('gray.100', 'gray.700');

  const handleMobileMenuToggle = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  // Measure header height dynamically
  useEffect(() => {
    const updateHeaderHeight = () => {
      if (headerRef.current) {
        const height = headerRef.current.offsetHeight;
        setHeaderHeight(height);
      }
    };

    // Initial measurement
    updateHeaderHeight();

    // Use ResizeObserver to watch for header height changes
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const height = entry.target.getBoundingClientRect().height;
        setHeaderHeight(height);
      }
    });

    if (headerRef.current) {
      resizeObserver.observe(headerRef.current);
    }

    // Also listen for window resize events as a fallback
    window.addEventListener('resize', updateHeaderHeight);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateHeaderHeight);
    };
  }, []);

  // Calculate dynamic width based on sidebar state and screen size
  const getMainContentWidth = () => {
    if (isMobile) {
      // On mobile, full width when menu is closed, full width when open (overlay)
      return '100vw';
    } else {
      // On desktop, calculate based on sidebar state
      const sidebarWidth = isSidebarCollapsed ? 70 : 250;
      return `calc(100vw - ${sidebarWidth}px)`;
    }
  };

  const getMainContentMarginLeft = () => {
    if (isMobile) {
      return 0; // No margin on mobile
    } else {
      return isSidebarCollapsed ? '70px' : '250px';
    }
  };
  return (
    <Flex flexDir={{ base: 'column', md: 'row' }} minH="100vh" position={'relative'} background={mainContentBg}>
      <Suspense fallback={<Box width="250px" height="100vh" bg={sidebarBg} />}>
        <Sidebar
          onCollapseChange={setIsSidebarCollapsed}
          isMobileMenuOpen={isMobileMenuOpen}
          onMobileMenuToggle={handleMobileMenuToggle}
        />
      </Suspense>

      {/* Main Content Area */}
      <Box
        flex="1"
        background={mainContentBg}
        minH="100vh"
        ml={getMainContentMarginLeft()}
        transition="margin-left 0.3s ease"
        display="flex"
        flexDirection="column"
        width={isMobile ? '100vw' : 'auto'}
      >
        {/* Sticky Header */}
        <Box
          ref={headerRef}
          position="fixed"
          width={getMainContentWidth()}
          top="0"
          zIndex="sticky"
          bg={headerBg}
          borderBottom="1px solid"
          borderColor={borderColor}
          shadow="sm"
          left={getMainContentMarginLeft()}
          transition="left 0.3s ease, width 0.3s ease"
        >
          <Suspense fallback={<Box height="60px" bg={headerBg} />}>
            <ConsistentHeader onMenuToggle={handleMobileMenuToggle} showMenuButton={true} />
          </Suspense>
        </Box>

        {/* Scrollable Content */}
        <Box
          flex="1"
          mt={`${headerHeight + 16}px`}
          px={{ md: 8, base: 4}}
          overflow="auto"
          id="main-data"
          maxW={getMainContentWidth()}
          width={getMainContentWidth()}
          bg={mainContentBg}
          transition="margin-top 0.2s ease"
          // p={{ md: 5, base: 0 }}
          css={{
            WebkitOverflowScrolling: 'touch',
            scrollBehavior: 'smooth',
          }}
        >
          {children}
        </Box>

        {/* Footer */}
        <Suspense fallback={<Box height="100px" bg={footerBg} />}>
          <ConsistentFooter />
        </Suspense>
      </Box>
      {/* Removed: QR Scanner - parking specific */}
      {/* QR Scanner - Positioned outside main content to avoid conflicts */}
      {/* <Suspense fallback={null}>
        <QrScanner />
      </Suspense> */}

      {/* Commented out - subscription not needed for now */}
      {/* Subscription Required Modal - Shows for users without subscription */}
      {/* <Suspense fallback={null}>
        <SubscriptionRequiredModal />
      </Suspense> */}

      {/* Draft Trip Handler - Shows dialog for draft trips after signin */}
      <Suspense fallback={null}>
        <DraftTripHandler />
      </Suspense>
    </Flex>
  );
};

export default MainLayout;
