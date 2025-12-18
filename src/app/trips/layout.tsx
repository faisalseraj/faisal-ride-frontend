'use client'
// import { Metadata } from 'next';
import MainLayout from '../_layout/layout';
import { Box } from '@chakra-ui/react';
import { getCookie } from 'cookies-next/client';
// export const metadata: Metadata = {
//   title: 'Trips - Faisal Ride',
//   description: 'Browse and search available trips',
// };

const AdminLayout: React.FC<{ children: React.ReactNode }> =  ({ children }) => {
  const idToken = getCookie('token');
console.log(idToken, "cookie is herexx")

  if (!idToken) {
    return <Box>{children}</Box>;
  }
  return <MainLayout>{children}</MainLayout>;
};

export default AdminLayout;
