import { Metadata } from 'next';
import MainLayout from '../_layout/layout';

export const metadata: Metadata = {
  title: 'My Bookings - Faisal Ride',
  description: 'View trips you have booked as a passenger',
};

const AdminLayout: React.FC<{ children: React.ReactNode }> = async ({ children }) => {
  return <MainLayout>{children}</MainLayout>;
};

export default AdminLayout;
