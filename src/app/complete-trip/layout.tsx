import { ReactNode } from 'react';
import MainLayout from '../_layout/layout';

export const metadata = {
  title: 'Complete Your Trip | Faisal Ride',
  description: 'Finalize and publish your carpool trip',
};

const AdminLayout: React.FC<{ children: React.ReactNode }> = async ({ children }) => {
  return <MainLayout>{children}</MainLayout>;
};

export default AdminLayout;


