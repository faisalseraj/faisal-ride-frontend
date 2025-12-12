'use client';

import { SimpleSelect } from '@/components/Inputs/SelectInput';
import { useMemo } from 'react';

const ColorSelect = ({ onChange, ...rest }: any) => {
  const options = useMemo(() => {
    return [
      { label: 'black', value: 'black' },
      { label: 'blue', value: 'blue' },
      { label: 'gold', value: 'gold' },
      { label: 'green', value: 'green' },
      { label: 'grey', value: 'grey' },
      { label: 'orange', value: 'orange' },
      { label: 'red', value: 'red' },
      { label: 'silver', value: 'silver' },
      { label: 'white', value: 'white' },
      { label: 'yellow', value: 'yellow' },
    ];
  }, []);

  return <SimpleSelect key={options} options={options} onChange={onChange} {...rest} />;
};

export default ColorSelect;
