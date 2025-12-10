import MainLayout from '../_layout/layout';
import { MobileGuard } from 'next-mobile-check';
import React from 'react';

const AdminLayout: React.FC<{ children: React.ReactNode }> = async ({ children }) => {
  return (
    <MainLayout>
      {children}
    </MainLayout>
  );
};

export default AdminLayout;
