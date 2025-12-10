'use client';

import { Box, CloseButton, Flex, Heading, IconButton, Skeleton, Stack, Text, useBreakpointValue } from '@chakra-ui/react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';
import { Fragment, memo, useCallback, useMemo, useState } from 'react';

import { AdminMenuLogo } from '../_icons/login/Admin';
import Link from 'next/link';
import { ROUTES_BY_ROLE } from '../_routes/routes';
import { Welcome } from '../_components/Shared/Welcome';
import { useColorModeValue } from '@/components/ui/color-mode';
import { usePathname } from 'next/navigation';
import { useSelf } from '../_hooks/useSelf';
import { useSubscriptionAwareRoutes } from '../_hooks/useSubscriptionAwareRoutes';

// Types
interface MenuItemProps {
  link: any;
  pathName: string;
  onClose: () => void;
  isCollapsed?: boolean;
}

interface SubMenuItemProps {
  child: any;
  pathName: string;
  onClose: () => void;
  isCollapsed?: boolean;
}

interface SidebarProps {
  onCollapseChange?: (isCollapsed: boolean) => void;
  isMobileMenuOpen?: boolean;
  onMobileMenuToggle?: () => void;
}

// Constants
const SIDEBAR_WIDTHS = {
  collapsed: '70px',
  expanded: '250px',
} as const;

const MOBILE_SIDEBAR_WIDTH = '250px';

// Utility functions
function getNestedValue(obj: any, path: string) {
  return path.split('.').reduce((acc, key) => acc?.[key], obj);
}

// Custom hook for theme colors
const useMenuTheme = () => {
  return {
    hoverBg: useColorModeValue('blue.100', 'gray.700'),
    activeBg: useColorModeValue('blue.200', 'gray.600'),
    textColor: useColorModeValue('blue.900', 'white'),
    indicatorBg: useColorModeValue('red.500', 'red.400'),
    indicatorTextColor: useColorModeValue('white', 'white'),
    sidebarBg: useColorModeValue('blue.50', 'gray.800'),
    sidebarBorder: useColorModeValue('blue.200', 'gray.700'),
    subTextColor: useColorModeValue('blue.600', 'gray.300'),
  };
};

// Indicator component
const MenuIndicator = memo(
  ({
    count,
    isCollapsed,
    indicatorBg,
    indicatorTextColor,
  }: {
    count: number;
    isCollapsed?: boolean;
    indicatorBg: string;
    indicatorTextColor: string;
  }) =>
    isCollapsed ? null : (
      <Box
        position="absolute"
        // top="8px"
        right={isCollapsed ? '8px' : '12px'}
        as="span"
        ml={1}
        bg={indicatorBg}
        borderRadius="full"
        // minW="8px"
        p={1}
        // width="16px"
        // height="16px"
        textAlign="center"
        // minH="8px"
      >
        <Text color={indicatorTextColor} fontSize="xs">
          {count}
        </Text>
      </Box>
    )
);

MenuIndicator.displayName = 'MenuIndicator';

// Memoized MenuItem component
const MenuItem = memo(({ link, pathName, onClose, isCollapsed }: MenuItemProps) => {
  const { hoverBg, activeBg, textColor, indicatorBg, indicatorTextColor } = useMenuTheme();

  const isActive = link.path === pathName;
  const hasIndicator = (link as any)?.indicator;
  const hasCount = link?.count;
 

  return (
    <Link href={link.path} prefetch onClick={onClose}>
      <Flex
        w="100%"
        p={2}
        align="center"
        _hover={{ bg: hoverBg }}
        position="relative"
        bg={isActive ? activeBg : 'transparent'}
        title={isCollapsed ? link.name : undefined}
      >
        {link.icon}
        {hasIndicator && hasCount && (
          <MenuIndicator
            count={link.count}
            isCollapsed={isCollapsed}
            indicatorBg={indicatorBg}
            indicatorTextColor={indicatorTextColor}
          />
        )}
        {!isCollapsed && (
          <Text ml={2} color={textColor}>
            {link.name}
          </Text>
        )}
      </Flex>
    </Link>
  );
});

MenuItem.displayName = 'MenuItem';

// Memoized SubMenuItem component
const SubMenuItem = memo(({ child, pathName, onClose, isCollapsed }: SubMenuItemProps) => {
  const { hoverBg, activeBg, textColor } = useMenuTheme();
  const isActive = child.path === pathName;

  // Don't render submenu items when collapsed
  if (isCollapsed) return null;

  return (
    <Link href={child.path} prefetch onClick={onClose}>
      <Flex p={2} align="center" _hover={{ bg: hoverBg }} w="100%" bg={isActive ? activeBg : 'transparent'}>
        <Text color={textColor} ml={2}>
          {child.name}
        </Text>
      </Flex>
    </Link>
  );
});

SubMenuItem.displayName = 'SubMenuItem';

// Custom hook for sidebar logic
const useSidebarLogic = (onCollapseChange?: (isCollapsed: boolean) => void) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const pathName = usePathname();
  const { self, selfLoading } = useSelf();

  const toggleDrawer = useCallback((state: boolean) => setIsDrawerOpen(state), []);

  const toggleCollapse = useCallback(() => {
    setIsCollapsed((prev) => {
      const newState = !prev;
      onCollapseChange?.(newState);
      return newState;
    });
  }, [onCollapseChange]);

  const handleMenuToggle = useCallback((menuName: string) => {
    setOpenMenu((prev) => (prev === menuName ? null : menuName));
  }, []);

  return {
    isDrawerOpen,
    isCollapsed,
    openMenu,
    pathName,
    self,
    selfLoading,
    toggleDrawer,
    toggleCollapse,
    handleMenuToggle,
  };
};

// Custom hook for valid links
const useValidLinks = (self: any, pathName: string) => {
  const subscriptionAwareRoutes = useSubscriptionAwareRoutes();
  
  return useMemo(() => {
    if (!self?.userType) return [];

    const routes = subscriptionAwareRoutes[self.userType] || [];
    if (!routes.length) return [];

    const currentLink = typeof window !== 'undefined' ? encodeURIComponent(window.location.href) : '/';

    return routes
      .filter((link) => {
        if (link.isHidden) return false;
        if (link.conditionKey) {
          return (self as any)?.[link.conditionKey] === true;
        }
        return true;
      })
      .map((link) => {
        const updatedLink = { ...link };

        if (link.appendCurrentLink) {
          updatedLink.path = `${link.path}?redirectTo=${currentLink}`;
        }

        if (link.indicatorKey) {
          const indicatorValue = getNestedValue(self, link.indicatorKey);
          const count = link.isIndicatorString ? Number(indicatorValue) : indicatorValue?.length;

          if (count > 0) {
            (updatedLink as any).indicator = link.isIndicatorString ? 'green' : 'red';
            (updatedLink as any).count = count;
          }
        }

        return updatedLink;
      });
  }, [self, pathName, subscriptionAwareRoutes]);
};

// Skeleton component
const SidebarSkeleton = memo(({ isCollapsed, isMobile = false }: { isCollapsed: boolean; isMobile?: boolean }) => {
  const { sidebarBg, textColor, sidebarBorder } = useMenuTheme();

  return (
    <Box
      display={{ base: 'none' }}
      width={isCollapsed ? SIDEBAR_WIDTHS.collapsed : SIDEBAR_WIDTHS.expanded}
      p={isCollapsed ? 2 : 4}
      bg={sidebarBg}
      color={textColor}
      height="100vh"
      borderRight="1px"
      borderColor={sidebarBorder}
      transition="width 0.3s ease, padding 0.3s ease"
      position="fixed"
      left={0}
      top={0}
      overflowY="auto"
      overflowX="hidden"
    >
      <Box height="100%" display="flex" flexDirection="column">
        {isMobile ? (
          <>
            {/* Fixed Header Skeleton */}
            <Box
              position="fixed"
              top="60px"
              left={0}
              width={isCollapsed ? SIDEBAR_WIDTHS.collapsed : SIDEBAR_WIDTHS.expanded}
              bg={sidebarBg}
              zIndex={3}
              p={4}
              borderBottom="1px solid"
              borderColor={sidebarBorder}
            >
              <Skeleton mb={4} height="20px" />
              <Skeleton height="60px" />
            </Box>
            {/* Scrollable Content Skeleton */}
            <Box position="relative" zIndex={1} height="100%" overflowY="auto" pt="140px" pb="80px" px={4}>
              <Skeleton height="36px" mb={4} />
              <Skeleton height="36px" mb={4} />
              <Skeleton height="36px" mb={4} />
              <Skeleton height="36px" mb={4} />
            </Box>
          </>
        ) : (
          <>
            <Skeleton mb={16} height="20px" />
            {!isCollapsed && <Skeleton height="120px" mb={12} />}
            <Box flex="1" overflowY="auto">
              <Skeleton height="36px" mb={4} />
              <Skeleton height="36px" mb={4} />
              <Skeleton height="36px" mb={4} />
              <Skeleton height="36px" mb={4} />
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
});

SidebarSkeleton.displayName = 'SidebarSkeleton';

// Main Sidebar component
const Sidebar = ({ onCollapseChange, isMobileMenuOpen = false, onMobileMenuToggle }: SidebarProps) => {
  const isMobile = useBreakpointValue({ base: true, md: false });
  const {
    isDrawerOpen,
    isCollapsed,
    openMenu,
    pathName,
    self,
    selfLoading,
    toggleDrawer,
    toggleCollapse,
    handleMenuToggle,
  } = useSidebarLogic(onCollapseChange);

  const validLinks = useValidLinks(self, pathName);
  const { sidebarBg, textColor, subTextColor, sidebarBorder, hoverBg, activeBg } = useMenuTheme();

  const linkBg = useColorModeValue(
    'linear-gradient(135deg, rgba(59, 130, 246, 0.05) 0%, rgba(147, 197, 253, 0.1) 100%)',
    'linear-gradient(135deg, rgba(31, 41, 55, 0.8) 0%, rgba(55, 65, 81, 0.9) 100%)'
  );

  const mobileBg = useColorModeValue(
    'linear-gradient(135deg, rgba(59, 130, 246, 0.05) 0%, rgba(147, 197, 253, 0.1) 100%)',
    'linear-gradient(135deg, rgba(31, 41, 55, 0.8) 0%, rgba(55, 65, 81, 0.9) 100%)'
  );

  const allLinks = useMemo(
    () => (
      <Stack width="100%" mt={4}>
        {validLinks.map((link, index) => {
          if ('children' in link) {
            const isOpen = !isCollapsed && (pathName.startsWith(link.path) || openMenu === link.name);
            return (
              <Box key={link.name || index} w="100%">
                <Flex
                  w="100%"
                  p={2}
                  align="center"
                  justify={isCollapsed ? 'center' : 'space-between'}
                  _hover={{ bg: hoverBg }}
                  bg={isOpen ? activeBg : 'transparent'}
                  onClick={() => !isCollapsed && handleMenuToggle(link.name)}
                  cursor={isCollapsed ? 'default' : 'pointer'}
                  title={isCollapsed ? link.name : undefined}
                >
                  <Flex align="center">
                    {link.icon}
                    {!isCollapsed && (
                      <Text ml={2} color={textColor}>
                        {link.name}
                      </Text>
                    )}
                  </Flex>
                  {!isCollapsed && (isOpen ? <ChevronUp color={textColor} /> : <ChevronDown color={textColor} />)}
                </Flex>
                {isOpen && (
                  <Stack pl={2} mt={2}>
                    {link?.children?.map((child, childIndex) => (
                      <SubMenuItem
                        key={child.path || childIndex}
                        child={child}
                        pathName={pathName}
                        onClose={() => onMobileMenuToggle?.()}
                        isCollapsed={isCollapsed}
                      />
                    ))}
                  </Stack>
                )}
              </Box>
            );
          }

          return (
            <MenuItem
              key={link.path}
              link={link}
              pathName={pathName}
              onClose={() => onMobileMenuToggle?.()}
              isCollapsed={isCollapsed}
            />
          );
        })}
      </Stack>
    ),
    [validLinks, pathName, openMenu, handleMenuToggle, toggleDrawer, isCollapsed, hoverBg, activeBg, textColor]
  );

  const renderWebLinks = useMemo(
    () => (
      <Fragment>
        <Box
          width={isCollapsed ? SIDEBAR_WIDTHS.collapsed : SIDEBAR_WIDTHS.expanded}
          bg={sidebarBg}
          color={textColor}
          height="100vh"
          borderRight="1px"
          borderColor={sidebarBorder}
          shadow="sm"
          transition="width 0.3s ease, padding 0.3s ease"
          position="fixed"
          left={0}
          top={0}
          display="flex"
          flexDirection="column"
        >
          {/* Collapse/Expand Button */}
          <IconButton
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            size="sm"
            variant="ghost"
            onClick={toggleCollapse}
            position="absolute"
            right={isCollapsed ? -2 : 4}
            top={isCollapsed ? 8 : 4}
            color={textColor}
            _hover={{ bg: hoverBg }}
            zIndex={2}
          >
            {isCollapsed ? <ChevronRight /> : <ChevronLeft />}
          </IconButton>

          {/* Fixed Header Section */}
          <Box p={isCollapsed ? 2 : 4} pb={2} flexShrink={0} background={linkBg}>
            <Link href="/">
              <AdminMenuLogo />
            </Link>

            {!isCollapsed && (
              <>
                <Heading as="h5" fontSize="sm" mb={6} textTransform="capitalize" color={textColor}>
                  {self?.userType?.replace(/-/g, ' ')}{' '}
                  <Text as="span" fontSize="10px" color={subTextColor}>
                    {self?.userType === 'admin' && self?.isSuperAdmin
                      ? '(Super Admin) '
                      : self?.userType === 'parking-spaces-provider-owner'
                      ? self?.isPaidParkingSpaceProvider
                        ? '(Paid) '
                        : '(Unpaid) '
                      : ''}
                  </Text>
                </Heading>
                <Box mb={4}>
                  <Welcome />
                </Box>
              </>
            )}
          </Box>

          {/* Scrollable Menu Links Section */}
          <Box flex="1" overflowY="auto" overflowX="hidden" px={isCollapsed ? 2 : 4} pb={4} background={linkBg}>
            {allLinks}
          </Box>
        </Box>
      </Fragment>
    ),
    [
      self?.isSuperAdmin,
      self?.userType,
      self?.isPaidParkingSpaceProvider,
      allLinks,
      sidebarBg,
      textColor,
      subTextColor,
      sidebarBorder,
      isCollapsed,
      toggleCollapse,
      hoverBg,
      linkBg,
    ]
  );

  if (isMobile) {
    return (
      <Fragment>
        {isMobileMenuOpen && (
          <Box
            position="fixed"
            top={0}
            left={0}
            width="100vw"
            height="100vh"
            bg="rgba(0, 0, 0, 0.5)"
            zIndex={1000}
            onClick={() => onMobileMenuToggle?.()}
          >
            <Box
              bg={sidebarBg}
              color={textColor}
              width={MOBILE_SIDEBAR_WIDTH}
              height="100vh"
              shadow="lg"
              position="relative"
              onClick={(e) => e.stopPropagation()}
              _before={{
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: mobileBg,
                pointerEvents: 'none',
                zIndex: 0,
              }}
            >
              {/* Fixed Header - Outside scrollable area */}
              <Box
                position="relative"
                top="60px" // Account for system header
                left={0}
                width={MOBILE_SIDEBAR_WIDTH}
                bg={sidebarBg}
                zIndex={3}
                p={4}
                borderBottom="1px solid"
                borderColor={sidebarBorder}
                _before={{
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: mobileBg,
                  pointerEvents: 'none',
                  zIndex: 0,
                }}
              >
                <Box position="relative" zIndex={1}>
                  <Flex justify="space-between" align="center" mb={4}>
                    <Heading as="h5" fontSize="sm" color={textColor}>
                      Dashboard
                    </Heading>
                    <CloseButton onClick={() => onMobileMenuToggle?.()} size="sm" color={textColor} />
                  </Flex>
                  <Box mb={4}>
                    <Welcome />
                  </Box>
                </Box>
              </Box>

              {/* Scrollable Content */}
              <Box
                position="relative"
                zIndex={1}
                height="100%"
                overflowY="auto"
                pt="60px" // Space for fixed header
                pb="80px" // Space for footer
                px={4}
              >
                {selfLoading ? <SidebarSkeleton isCollapsed={false} isMobile={true} /> : allLinks}
              </Box>
            </Box>
          </Box>
        )}
      </Fragment>
    );
  }

  return selfLoading ? <SidebarSkeleton isCollapsed={isCollapsed} /> : renderWebLinks;
};

export default Sidebar;
