import { Suspense } from 'react';
import { SuspenseLoading } from '@/app/_components/Shared/Loading';

const Layout = ({ children }: any) => {
  return <Suspense fallback={<SuspenseLoading />}>{children}</Suspense>;
};
export default Layout