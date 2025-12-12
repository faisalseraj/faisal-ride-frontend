'use client';

import { SimpleSelect } from '@/components/Inputs/SelectInput';
import { USER_TYPE } from '@/app/_types';
import { convertUserType } from '../constants/TableFields';
import { useMemo } from 'react';
import { useSelf } from '@/app/_hooks/useSelf';

const LicensePlateSelect = ({ onChange,  ...rest }: any) => {
  const { self } = useSelf();
  const options = useMemo(() => {
    return self?.licensePlates.map((pl) => ({ value: pl.plate, label: pl.plate }));
  }, [ self]);

  return <SimpleSelect key={options} options={options} onChange={onChange} {...rest} />;
};

export default LicensePlateSelect;
