import { Metadata } from 'next';
import MainLayout from '../_layout/layout';

export const metadata: Metadata = {
  title: 'My Trips - Faisal Ride',
  description: 'Manage trips you are offering as a driver',
};

const AdminLayout: React.FC<{ children: React.ReactNode }> = async ({ children }) => {
  return <MainLayout>{children}</MainLayout>;
};

export default AdminLayout;
