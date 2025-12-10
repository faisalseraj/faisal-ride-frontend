import { Bell, Home, LogOut, Ticket } from 'lucide-react';
import { Building, Car, Map, Send, User as UserIcon, Warehouse } from 'lucide-react';
import { Settings, Shield } from 'lucide-react';

import { BarChart3 } from 'lucide-react';
import { CreditCard } from 'lucide-react';
import { FileText } from 'lucide-react';
import { Mail } from 'lucide-react';
import { MessageCircle } from 'lucide-react';
import { ReactElement } from 'react';
import { User } from '../_types';
import { useSubscriptionStatus } from '../_hooks/useSubscriptionStatus';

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
  requiresSubscription?: boolean;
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

const TOW_REQUEST_ROUTES = {
  towRequests: {
    name: 'Tow Requests',
    path: '/tow-requests',
    icon: <Car />,
    indicatorKey: 'towRequests.notificationCount',
    isIndicatorString: true,
    requiresSubscription: true,
    priority: 4,
  },
  newTowRequest: {
    name: 'New Tow request',
    path: '/tow-requests/new',
    icon: <Building />,
    isHidden: true,
    requiresSubscription: true,
  },
  towRequestInvoice: {
    name: 'Tow request invoice',
    path: '/tow-requests/new/invoice',
    icon: <Building />,
    requiresSubscription: true,
    isHidden: true,
  },
  discardTowRequest: { name: 'Discard tow request', path: '/tow-requests/new/abc', icon: <Building />, isHidden: true },
} as const;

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

// Helper function to get apartment-related routes
const getApartmentRoutes = (): RouteItem[] => [
  // {
  //   name: 'Apartments',
  //   path: '/company/apartments',
  //   priority: 4,
  //   icon: <Building />,
  //   children: [
  //     { name: 'My Apartment Complexes', path: '/company/apartments' },
  //     { name: 'Employees', path: '/company/apartments/apartment-complex-employee' },
  //     { name: 'Managers', path: '/company/apartments/apartment-complex-manager' },
  //     { name: 'Renters', path: '/company/apartments/renter' },
  //   ],
  // },
];

// Helper function to get tow company routes
const getTowCompanyRoutes = (): RouteItem[] => [
  {
    name: 'My Tow Companies',
    path: '/my-tow-company',
    icon: <Building />,
    priority: 2,
  },
  {
    name: 'Subscription',
    path: '/subscription-management',
    icon: <CreditCard />,
    priority: 3,
  },
];

// Helper function to get tow request routes
const getTowRequestRoutes = (): RouteItem[] => [
  TOW_REQUEST_ROUTES.towRequests,
  TOW_REQUEST_ROUTES.discardTowRequest,
  TOW_REQUEST_ROUTES.towRequestInvoice,
];

// Helper function to filter routes based on subscription status
const filterRoutesBySubscription = (routes: RouteItem[], hasActiveSubscription: boolean): RouteItem[] => {
  return routes.filter((route) => {
    // If route requires subscription and user doesn't have one, hide it
    if (route.requiresSubscription && !hasActiveSubscription) {
      return false;
    }
    // Recursively filter children
    if (route.children) {
      route.children = filterRoutesBySubscription(route.children, hasActiveSubscription);
    }
    return true;
  });
};

export const ROUTES_BY_ROLE = ({
  isSuperAdmin = false,
  isPaidParkingSpaceProvider = false,
  isTowOperator = false,
  userType = 'renter',
  hasActiveSubscription = true, // Default to true for non-tow-company users
  ...user
}: Partial<User> & { userType?: string; hasActiveSubscription?: boolean }): Record<string, RouteItem[]> => {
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
      TOW_REQUEST_ROUTES.towRequests,
      TOW_REQUEST_ROUTES.newTowRequest,
      TOW_REQUEST_ROUTES.towRequestInvoice,
      TOW_REQUEST_ROUTES.discardTowRequest,
      { name: 'All Companies', path: '/companies/companies', icon: <Building />, priority: 5 },
      { name: 'Subscription Tiers', path: '/tiers', icon: <CreditCard />, priority: 6 },
      { name: 'Subscription Management', path: '/admin-subscriptions', icon: <CreditCard />, priority: 7 },
      { name: 'VSF Management', path: '/vsf-management', icon: <Warehouse />, priority: 8 },
      { name: 'Jurisdictions', path: '/jurisdictions', icon: <Map />, priority: 9 },
      { name: 'Roles Management', path: '/roles-management', icon: <Shield />, priority: 10 },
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

    'apartment-complex-owner': createRoleRoutes([
      ...getCommonRoutes(),
      ...getApartmentRoutes(),
      // COMMON_ROUTES.logs,
      COMMON_ROUTES.emailLogs,
      // COMMON_ROUTES.bookParking,
      COMMON_ROUTES.logout,
    ]),

    'apartment-complex-manager': createRoleRoutes([
      ...getCommonRoutes(),
      // {
      //   name: 'Apartments',
      //   path: '/company/apartments',
      //   priority: 4,
      //   icon: <Building />,
      //   children: [
      //     { name: 'My Apartment Complex', path: '/company/apartments' },
      //     { name: 'Employees', path: '/company/apartments/apartment-complex-employee' },
      //     { name: 'Managers', path: '/company/apartments/apartment-complex-manager' },
      //   ],
      // },
      // COMMON_ROUTES.logs,
      COMMON_ROUTES.emailLogs,
      // COMMON_ROUTES.bookParking,
      COMMON_ROUTES.logout,
    ]),

    'tow-company-owner': createRoleRoutes(
      filterRoutesBySubscription(
        [
          ...getCommonRoutes(),
          ...getTowCompanyRoutes(),
          // COMMON_ROUTES.logs,
          COMMON_ROUTES.emailLogs,
          ...getTowRequestRoutes(),
          // COMMON_ROUTES.reports,
          // COMMON_ROUTES.bookParking,
          COMMON_ROUTES.logout,
        ],
        hasActiveSubscription
      )
    ),

    'tow-company-manager': createRoleRoutes(
      filterRoutesBySubscription(
        [
          ...getCommonRoutes(),
          ...getTowCompanyRoutes(),
          ...getTowRequestRoutes(),
          // COMMON_ROUTES.reports,
          // COMMON_ROUTES.bookParking,
          COMMON_ROUTES.logout,
        ],
        hasActiveSubscription
      )
    ),

    'apartment-complex-employee': createRoleRoutes([
      ...getCommonRoutes(),
      // { name: 'List Apartments', path: '/list-apartments', icon: <Building />, conditionKey: 'allowApartments', priority: 4 },
      // COMMON_ROUTES.bookParking,
      COMMON_ROUTES.logout,
    ]),

    'tow-company-employee': createRoleRoutes(
      filterRoutesBySubscription(
        [
          ...getCommonRoutes(),
          ...(isTowOperator
            ? [TOW_REQUEST_ROUTES.towRequests, TOW_REQUEST_ROUTES.newTowRequest, TOW_REQUEST_ROUTES.towRequestInvoice]
            : []),
          // COMMON_ROUTES.bookParking,
          COMMON_ROUTES.logout,
        ],
        hasActiveSubscription
      )
    ),

    renter: createRoleRoutes([
      COMMON_ROUTES.dashboard,
      // { name: 'My Apartments', path: '/renter/apartments', icon: <Building />, priority: 4 },
      // COMMON_ROUTES.myBookings,
      COMMON_ROUTES.chat,
      // COMMON_ROUTES.notifications,
      COMMON_ROUTES.profile,
      COMMON_ROUTES.logout,
    ]),

    'parking-spaces-provider-owner': createRoleRoutes([
      COMMON_ROUTES.dashboard,
      COMMON_ROUTES.enhancedLogs,
      TOW_REQUEST_ROUTES.towRequests,
      TOW_REQUEST_ROUTES.newTowRequest,
      TOW_REQUEST_ROUTES.towRequestInvoice,
      // COMMON_ROUTES.myBookings,
      COMMON_ROUTES.chat,
      // COMMON_ROUTES.notifications,
      COMMON_ROUTES.profile,
      COMMON_ROUTES.logout,
    ]),

    'parking-spaces-provider-employee': createRoleRoutes([
      COMMON_ROUTES.dashboard,
      COMMON_ROUTES.enhancedLogs,
      TOW_REQUEST_ROUTES.towRequests,
      TOW_REQUEST_ROUTES.towRequestInvoice,
      TOW_REQUEST_ROUTES.newTowRequest,
      // COMMON_ROUTES.myBookings,
      COMMON_ROUTES.chat,
      //  COMMON_ROUTES.notifications,
      COMMON_ROUTES.profile,
      COMMON_ROUTES.logout,
    ]),
    'tow-requester': createRoleRoutes([
      COMMON_ROUTES.dashboard,
      // COMMON_ROUTES.enhancedLogs,
      TOW_REQUEST_ROUTES.towRequests,
      TOW_REQUEST_ROUTES.towRequestInvoice,
      TOW_REQUEST_ROUTES.newTowRequest,
      COMMON_ROUTES.chat,
      COMMON_ROUTES.profile,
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
  towRequest: {
    list: '/tow-requests',
    new: '/tow-requests/new',
    details: (id: string) => `/tow-requests/${id}`,
    invoice: (id: string) => `/tow-requests/${id}/invoice`,
    invite: (token: string) => `/tow-invite/${token}`,
  },
  chat: {
    main: '/chat',
    room: (roomId: string) => `/chat/${roomId}`,
  },
} as const;
