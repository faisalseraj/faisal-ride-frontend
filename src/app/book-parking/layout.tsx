import MainLayout from '../_layout/layout';
import React from 'react';

const AdminLayout: React.FC<{ children: React.ReactNode }> = async ({ children }) => {
  return <MainLayout>{children}</MainLayout>;
};

export default AdminLayout;
