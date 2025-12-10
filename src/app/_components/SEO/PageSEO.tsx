'use client';

import { SEOHead } from './SEOHead';

interface PageSEOProps {
  page: string;
  title?: string;
  description?: string;
  keywords?: string;
  noIndex?: boolean;
  structuredData?: object;
}

const pageMetadata = {
  'all-admins': {
    title: 'All Administrators',
    description: 'Manage all system administrators and their permissions in the parking management system.',
    keywords: 'administrators, admin management, user permissions, system admin'
  },
  'book-parking': {
    title: 'Book Parking',
    description: 'Reserve and book parking spaces in your apartment complex with real-time availability.',
    keywords: 'book parking, reserve parking, parking spaces, apartment parking'
  },
  'chat': {
    title: 'Chat Support',
    description: 'Get instant support and communicate with other users through our integrated chat system.',
    keywords: 'chat support, customer service, real-time communication, help desk'
  },
  'check-license': {
    title: 'Check License Plate',
    description: 'Verify and check license plate information for parking management and security.',
    keywords: 'license plate check, vehicle verification, parking security, license lookup'
  },
  'companies': {
    title: 'Companies Management',
    description: 'Manage companies, their employees, and parking space providers in your system.',
    keywords: 'company management, employee management, business administration, corporate accounts'
  },
  'company': {
    title: 'Company Dashboard',
    description: 'Access your company dashboard to manage employees, parking spaces, and operations.',
    keywords: 'company dashboard, business management, corporate portal, company operations'
  },
  'jurisdictions': {
    title: 'Jurisdictions',
    description: 'Manage parking jurisdictions, rules, and regulations for different areas.',
    keywords: 'jurisdictions, parking rules, regulations, area management, compliance'
  },
  'list-apartments': {
    title: 'Apartment Listings',
    description: 'View and manage apartment complex listings and their parking configurations.',
    keywords: 'apartment listings, property management, residential parking, apartment complexes'
  },
  'log': {
    title: 'System Logs',
    description: 'View system logs, activity records, and audit trails for monitoring and debugging.',
    keywords: 'system logs, audit trail, activity monitoring, debugging, system records'
  },
  'my-bookings': {
    title: 'My Bookings',
    description: 'View and manage your parking space bookings and reservations.',
    keywords: 'my bookings, parking reservations, booking history, reservation management'
  },
  'my-tow-company': {
    title: 'My Tow Company',
    description: 'Manage your tow company operations, vehicles, and service requests.',
    keywords: 'tow company, towing services, vehicle management, service operations'
  },
  'notifications': {
    title: 'Notifications',
    description: 'View and manage your system notifications and alerts.',
    keywords: 'notifications, alerts, system messages, updates, reminders'
  },
  'profile': {
    title: 'User Profile',
    description: 'Manage your user profile, account settings, and personal information.',
    keywords: 'user profile, account settings, personal information, profile management'
  },
  'promote-demote': {
    title: 'Promote/Demote Users',
    description: 'Promote or demote user roles and permissions within the system.',
    keywords: 'user roles, permissions, promote users, demote users, role management'
  },
  'renter': {
    title: 'Renter Management',
    description: 'Manage renters, their information, and parking assignments.',
    keywords: 'renter management, tenant management, resident information, rental properties'
  },
  'system-settings': {
    title: 'System Settings',
    description: 'Configure system-wide settings, preferences, and administrative options.',
    keywords: 'system settings, configuration, admin settings, system preferences'
  },
  'theme-demo': {
    title: 'Theme Demo',
    description: 'Preview and test different theme options and UI configurations.',
    keywords: 'theme demo, UI preview, design testing, theme customization'
  },
  'tow-invite': {
    title: 'Tow Company Invitations',
    description: 'Manage tow company invitations and partnership requests.',
    keywords: 'tow invitations, partnership requests, tow company partnerships, service invitations'
  },
  'tow-requests': {
    title: 'Tow Requests',
    description: 'View and manage tow service requests and vehicle removal operations.',
    keywords: 'tow requests, vehicle removal, towing services, service requests'
  },
  'user': {
    title: 'User Management',
    description: 'Manage users, their accounts, and system access permissions.',
    keywords: 'user management, account management, user administration, access control'
  },
  'enhanced-logs': {
    title: 'Enhanced Logs',
    description: 'Advanced logging system with detailed analytics and monitoring capabilities.',
    keywords: 'enhanced logs, advanced analytics, detailed monitoring, system analytics'
  }
};

export const PageSEO = ({ 
  page, 
  title, 
  description, 
  keywords, 
  noIndex = false, 
  structuredData 
}: PageSEOProps) => {
  const metadata = pageMetadata[page as keyof typeof pageMetadata] || {
    title: page.charAt(0).toUpperCase() + page.slice(1).replace(/-/g, ' '),
    description: `Manage ${page.replace(/-/g, ' ')} in the Hits Towing Manager system.`,
    keywords: page.replace(/-/g, ', ')
  };

  return (
    <SEOHead
      title={title || metadata.title}
      description={description || metadata.description}
      keywords={keywords || metadata.keywords}
      noIndex={noIndex}
      structuredData={structuredData}
    />
  );
};
