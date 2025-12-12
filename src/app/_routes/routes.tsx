import { Building, User as UserIcon } from 'lucide-react';
import { Home, LogOut, Ticket } from 'lucide-react';
import { Settings, Shield } from 'lucide-react';

import { BarChart3 } from 'lucide-react';
import { CreditCard } from 'lucide-react';
import { FileText } from 'lucide-react';
import { Mail } from 'lucide-react';
import { MessageCircle } from 'lucide-react';
import { ReactElement } from 'react';
import { User } from '../_types';

// import { useSubscriptionStatus } from '../_hooks/useSubscriptionStatus'; // Commented out - subscription not needed for now

// Types
export type RouteItem = {
  name: string;
  path: string;
  icon?: ReactElement;
  children?: RouteItem[];
  conditionKey?: string;
  indicatorKey?: string;
  appendCurrentLink?: boolean;
  includeExtraParams?: boolean;
  isIndicatorString?: boolean;
  isHidden?: boolean;
  priority?: number;
  // requiresSubscription?: boolean; // Commented out - subscription not needed for now
};

export type UserRole = keyof ReturnType<typeof ROUTES_BY_ROLE>;

// Constants
const COMMON_ROUTES = {
  dashboard: { name: 'Dashboard', path: '/dashboard', icon: <Home />, priority: 1 },
  // checkLicense: { name: 'Check License', path: '/check-license', icon: <Send />, priority: 3+3 },
  // logs: { name: 'Logs', path: '/log/all-logs', icon: <FileText /> },
  // bookParking: { name: 'Book A Parking Space', path: '/book-parking', icon: <Car />, isHidden: true, priority: 4+3 },
  // myBookings: { name: 'My Bookings', path: '/my-bookings', icon: <Car />, priority: 5+3 },
  reports: { name: 'Reports', path: '/reports', icon: <BarChart3 />, priority: 5 },
  emailLogs: { name: 'Email Logs', path: '/log/email-logs', icon: <Mail />, priority: 6 + 3 },
  enhancedLogs: { name: 'Logs', path: '/enhanced-logs', icon: <FileText />, priority: 7 + 3 },
  chat: { name: 'Chat', path: '/chat', icon: <MessageCircle />, priority: 8 + 3 },
  profile: { name: 'Profile', path: '/profile', icon: <UserIcon />, priority: 9 + 3 },
  // notifications: { name: 'Notifications', path: '/notifications', icon: <Bell />, indicatorKey: 'notifications', priority: 10+3 },
  logout: { name: 'Logout', path: '/auth/signout', icon: <LogOut />, appendCurrentLink: true, priority: 11 + 3 },
} as const;

// Removed: TOW_REQUEST_ROUTES - parking/towing specific

// Helper function to create role-specific routes
const createRoleRoutes = (baseRoutes: RouteItem[], additionalRoutes: RouteItem[] = []): RouteItem[] => {
  const allRoutes = [...baseRoutes, ...additionalRoutes];
  return allRoutes.sort((a, b) => (a.priority || 999) - (b.priority || 999));
};

// Helper function to get common routes for most roles
const getCommonRoutes = (): RouteItem[] => [
  COMMON_ROUTES.dashboard,
  // COMMON_ROUTES.checkLicense,
  COMMON_ROUTES.enhancedLogs,
  // COMMON_ROUTES.myBookings,
  COMMON_ROUTES.chat,
  // COMMON_ROUTES.notifications,
  COMMON_ROUTES.profile,
];

// Removed: getApartmentRoutes - parking/towing specific

// Removed: getTowCompanyRoutes, getTowRequestRoutes - parking/towing specific

// Commented out - subscription not needed for now
// Helper function to get subscription routes
// const getSubscriptionRoutes = (): RouteItem[] => [
//   {
//     name: 'Subscription',
//     path: '/subscription-management',
//     icon: <CreditCard />,
//     priority: 3,
//   },
// ];

// Commented out - subscription not needed for now
// Helper function to filter routes based on subscription status
// const filterRoutesBySubscription = (routes: RouteItem[], hasActiveSubscription: boolean): RouteItem[] => {
//   return routes.filter((route) => {
//     // If route requires subscription and user doesn't have one, hide it
//     if (route.requiresSubscription && !hasActiveSubscription) {
//       return false;
//     }
//     // Recursively filter children
//     if (route.children) {
//       route.children = filterRoutesBySubscription(route.children, hasActiveSubscription);
//     }
//     return true;
//   });
// };

export const ROUTES_BY_ROLE = ({
  isSuperAdmin = false,
  userType = 'user',
  // hasActiveSubscription = true, // Commented out - subscription not needed for now
  ...user
}: Partial<User> & { userType?: string; /* hasActiveSubscription?: boolean */ }): Record<string, RouteItem[]> => {
  return {
    admin: createRoleRoutes([
      COMMON_ROUTES.dashboard,
      {
        name: 'Approve Reject Users',
        path: '/user/approve-reject',
        icon: <Ticket />,
        includeExtraParams: true,
        priority: 2,
      },
      ...(isSuperAdmin
        ? [
            { name: 'All Admin', path: '/all-admins', icon: <UserIcon />, priority: 3 },
            { name: 'System Settings', path: '/system-settings', icon: <Settings />, priority: 4 },
          ]
        : []),
      { name: 'All Companies', path: '/companies/companies', icon: <Building />, priority: 5 },
      // { name: 'Subscription Tiers', path: '/tiers', icon: <CreditCard />, priority: 6 }, // Commented out - subscription not needed for now
      // { name: 'Subscription Management', path: '/admin-subscriptions', icon: <CreditCard />, priority: 7 }, // Commented out - subscription not needed for now
      { name: 'Roles Management', path: '/roles-management', icon: <Shield />, priority: 6 },
      // COMMON_ROUTES.reports,
      // COMMON_ROUTES.checkLicense,
      // COMMON_ROUTES.logs,
      COMMON_ROUTES.enhancedLogs,
      COMMON_ROUTES.emailLogs,
      // COMMON_ROUTES.bookParking,
      // COMMON_ROUTES.myBookings,
      COMMON_ROUTES.chat,
      COMMON_ROUTES.profile,
      // COMMON_ROUTES.notifications,
      COMMON_ROUTES.logout,
    ]),

    // Removed: apartment-complex-owner, apartment-complex-manager, apartment-complex-employee - parking specific
    // Removed: tow-company-owner, tow-company-manager, tow-company-employee - towing specific
    // Removed: parking-spaces-provider-owner, parking-spaces-provider-employee - parking specific
    // Removed: tow-requester - towing specific
    // Removed: renter - parking specific

    // Generic user routes (can be customized for carpooling)
    user: createRoleRoutes([
      ...getCommonRoutes(),
      // ...getSubscriptionRoutes(), // Commented out - subscription not needed for now
      COMMON_ROUTES.emailLogs,
      COMMON_ROUTES.logout,
    ]),
  };
};

export const routes = {
  app: {
    home: '/',
    signIn: '/sign-in/phone',
    otpScreen: (token: string, attempts: number, redirectTo: string) =>
      `/auth/signin/otp?token=${token}&attempts=${attempts}&redirectTo=${redirectTo}`,
    partnerLogin: '/sign-in/phone',
    register: '/auth/register',
    contact: '/contact',
    changePassword: '/change-password',
    changeProfile: '/change-profile',
    signUp: '/register',
    settings: '/settings',
    emailVerification: '/emailVerification',
    contactSupport: '/auth/contact-support',
    verifyAccount: (token?: string) => `/account-verify/${token || ''}`,
    accountSuspended: '/auth/account-suspended',
    resetPasswordEmail: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
    emailSet: '/set-email/success',
  },

  admin: {
    designs: '/admin/designs',
    userManagement: {
      userManagement: '/admin/user-management/manage',
      logs: '/admin/user-management/logs',
      emailLogs: '/admin/user-management/email-logs',
      AILogs: '/admin/user-management/ai-logs',
      emailCampaign: '/admin/user-management/email-logs/campaign',
      smsLogs: '/admin/user-management/sms-logs',
      smsCampaign: '/admin/user-management/sms-logs/campaign',
      dashboard: '/admin/user-management/dashboard',
    },

    home: '/dashboard',
    login: '/auth/signin',
  },
  main: {
    home: '/ai/home',
  },
  // Removed: towRequest routes - parking/towing specific
  ride: {
    list: '/rides',
    new: '/rides/new',
    details: (id: string) => `/rides/${id}`,
    invite: (token: string) => `/ride-invite/${token}`,
  },
  chat: {
    main: '/chat',
    room: (roomId: string) => `/chat/${roomId}`,
  },
} as const;
