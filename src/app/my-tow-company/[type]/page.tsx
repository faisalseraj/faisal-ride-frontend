'use client';

import { redirect, useParams, useRouter } from 'next/navigation';

import CompaniesContainer from '@/app/_containers/companies';
import { USER_TYPE_ManagerAndEmployees } from '@/app/_types';
import { useEffect } from 'react';

export default function Companies() {
  const { type } = useParams();
  const router = useRouter();
  useEffect(() => {
    if (!USER_TYPE_ManagerAndEmployees.slice(0, 2).includes(type as unknown as string) && type !== 'parking-spaces-provider-owner') {
      window.history.replaceState({}, document.title, '/my-tow-company');
      router.replace('/my-tow-company');
    }
  }, []);

  return <CompaniesContainer />;
}
