import MainLayout from '../_layout/layout';
import React from 'react';

export default function AdminSubscriptionsLayout({ children }: { children: React.ReactNode }) {
  return <MainLayout>{children}</MainLayout>;
}
