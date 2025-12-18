import { Building, Calendar, Car, Home, LogOut, MapPin, MessageCircle, Settings, Shield, Ticket, User as UserIcon } from 'lucide-react';
import { FileText, Mail } from 'lucide-react';

import { ReactElement } from 'react';
import { User } from '../_types';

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
};

export type UserRole = keyof ReturnType<typeof ROUTES_BY_ROLE>;

// Constants
const COMMON_ROUTES = {
  dashboard: { name: 'Dashboard', path: '/dashboard', icon: <Home />, priority: 1 },
  trips: { name: 'Find a Ride', path: '/trips', icon: <MapPin />, priority: 2 },
  myTrips: { name: 'My Trips', path: '/my-trips', icon: <Car />, priority: 3 },
  myBookings: { name: 'My Bookings', path: '/my-bookings', icon: <Ticket />, priority: 4 },
  enhancedLogs: { name: 'Logs', path: '/enhanced-logs', icon: <FileText />, priority: 7 },
  chat: { name: 'Chat', path: '/chat', icon: <MessageCircle />, priority: 8 },
  profile: { name: 'Profile', path: '/profile', icon: <UserIcon />, priority: 9 },
  logout: { name: 'Logout', path: '/auth/signout', icon: <LogOut />, appendCurrentLink: true, priority: 10 },
} as const;

// Helper function to create role-specific routes
const createRoleRoutes = (baseRoutes: RouteItem[], additionalRoutes: RouteItem[] = []): RouteItem[] => {
  const allRoutes = [...baseRoutes, ...additionalRoutes];
  return allRoutes.sort((a, b) => (a.priority || 999) - (b.priority || 999));
};

// Helper function to get common routes for most roles
const getCommonRoutes = (): RouteItem[] => [
  COMMON_ROUTES.dashboard,
  COMMON_ROUTES.trips,
  COMMON_ROUTES.myTrips,
  COMMON_ROUTES.myBookings,
  COMMON_ROUTES.enhancedLogs,
  COMMON_ROUTES.chat,
  COMMON_ROUTES.profile,
];

export const ROUTES_BY_ROLE = ({
  isSuperAdmin = false,
  userType,
  ...user
}: Partial<User> & { userType?: string }): Record<string, RouteItem[]> => {
  // Common routes for all non-admin users
  const commonUserRoutes = createRoleRoutes([
    ...getCommonRoutes(),
    COMMON_ROUTES.logout,
  ]);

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
      { name: 'Roles Management', path: '/roles-management', icon: <Shield />, priority: 6 },
      { name: 'All Trips', path: '/trips', icon: <Car />, priority: 7 }, // Admin view only - no create
      COMMON_ROUTES.enhancedLogs,
      { name: 'Email Logs', path: '/log/email-logs', icon: <Mail />, priority: 8 },
      COMMON_ROUTES.chat,
      COMMON_ROUTES.profile,
      COMMON_ROUTES.logout,
    ]),

    // Fallback routes for any user type not explicitly defined
    // These will be used for all non-admin user types
    default: commonUserRoutes,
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
  trip: {
    list: '/trips',
    new: '/trips/new',
    details: (id: string) => `/trips/${id}`,
    myTrips: '/trips/my-trips',
    myBookings: '/trips/my-bookings',
    search: '/trips/search',
  },
  chat: {
    main: '/chat',
    room: (roomId: string) => `/chat/${roomId}`,
  },
} as const;
