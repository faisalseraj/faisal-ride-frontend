'use client';

import { SimpleSelect } from '@/components/Inputs/SelectInput';
import { USER_TYPE } from '@/app/_types';
import { convertUserType } from '../constants/TableFields';
import { useMemo } from 'react';
import { useSelf } from '@/app/_hooks/useSelf';

const RoleSelect = ({ onChange, userType, ...rest }: any) => {
  const { self } = useSelf();
  const options = useMemo(() => {
    return USER_TYPE.filter((type) => {
      if (userType === 'apartment-complex-owner' && self?.userType === 'admin') {
        onChange({ value: 'apartment-complex-owner', label: convertUserType('apartment-complex-owner') });
        return type === 'apartment-complex-owner' || type === 'tow-company-owner' || type === 'parking-spaces-provider-owner';
      }
      if ((self?.userType === 'apartment-complex-employee' || userType === 'renter') && type === 'renter') return true;
      if (userType === 'renter' && type !== 'renter') return false;
      if (self?.userType === 'apartment-complex-manager' && type === 'apartment-complex-employee') return true;
      if (self?.userType === 'tow-company-manager' && type === 'tow-company-employee') return true;
      if (userType.includes('apartment-complex')) {
        return ['apartment-complex-manager', 'apartment-complex-employee'].includes(type);
      }
      if (userType.includes('tow-company')) {
        let types = ['tow-company-manager', 'tow-company-employee'];
        if (self?.userType === 'admin') {
          types = [...types, 'parking-spaces-provider-owner'];
        }
        return types.includes(type);
      }
      return type !== 'admin' && type !== 'apartment-complex-owner' && type !== 'tow-company-owner';
    }).map((type, index) => ({ value: type, label: convertUserType(type), key: type }));
  }, [userType, self]);

  return <SimpleSelect key={options} options={options} onChange={onChange} {...rest} />;
};

export const RoleSelectV2 = ({ onChange, ...rest }: any) => {
  const options = useMemo(() => {
    return USER_TYPE.filter((type) => {
      return type !== 'admin';
    }).map((type, index) => ({ value: type, label: convertUserType(type), key: type }));
  }, []);

  return <SimpleSelect key={options} options={options} onChange={onChange} {...rest} />;
};

export default RoleSelect;
