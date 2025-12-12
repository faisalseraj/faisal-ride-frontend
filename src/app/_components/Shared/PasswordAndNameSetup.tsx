'use client';

import { AccountSetupForm } from './AccountSetupForm';
import { useSelf } from '@/app/_hooks/useSelf';

/**
 * PasswordAndNameSetup - Wrapper component that uses the shared AccountSetupForm
 * This is displayed as a popup dialog when the user needs to complete their account setup
 */
export const PasswordAndNameSetup = () => {
  const { self } = useSelf();

  return (
    <AccountSetupForm
      asDialog={true}
      email={self?.email}
      phoneNumber={self?.phoneNumber}
      isDefaultPassword={self?.isDefaultPassword}
    />
  );
};

export default PasswordAndNameSetup;
