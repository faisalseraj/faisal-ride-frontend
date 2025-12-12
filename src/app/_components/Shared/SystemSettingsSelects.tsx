'use client';

import { SimpleSelect } from '@/components/Inputs/SelectInput';
import { useMemo } from 'react';
import { useSelf } from '@/app/_hooks/useSelf';

export const OcrModalSelect = ({ onChange, userType, ...rest }: any) => {
  const { self } = useSelf();
  const options = useMemo(() => {
    return ['azure', 'google'].map((type) => ({ value: type, label: type?.toUpperCase() }));
  }, [userType, self]);
  return <SimpleSelect key={options} options={options} onChange={onChange} {...rest} />;
};

export const AiToolSelect = ({ onChange, ...rest }: any) => {
  const options = useMemo(() => {
    return ['chatgpt', 'gemini', 'xai'].map((type) => ({ value: type, label: type?.toUpperCase() }));
  }, []);

  return <SimpleSelect key={options} options={options} onChange={onChange} {...rest} />;
};
