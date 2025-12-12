import React, { Suspense } from 'react';

import MainLayout from '../_layout/layout';
import { SubscriptionRequiredModal } from '../_components/SubscriptionRequiredModal';

const AdminLayout: React.FC<{ children: React.ReactNode }> = async ({ children }) => {
  return (
    <MainLayout>
      {children}
      <Suspense fallback={null}>
        <SubscriptionRequiredModal />
      </Suspense>
    </MainLayout>
  );
};

export default AdminLayout;
