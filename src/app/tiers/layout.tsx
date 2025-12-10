import MainLayout from '../_layout/layout';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Subscription Tiers Management',
  description: 'Manage subscription tiers and pricing plans',
};

export default function TiersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <MainLayout>{children}</MainLayout>;
}
