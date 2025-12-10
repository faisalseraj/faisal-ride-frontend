import MainLayout from '../_layout/layout';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'VSF Management - Hits Towing Manager',
  description: 'Manage Vehicle Storage Facilities and scrape data from TDLR',
};

export default function VSFManagementLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <MainLayout>{children}</MainLayout>;
}
