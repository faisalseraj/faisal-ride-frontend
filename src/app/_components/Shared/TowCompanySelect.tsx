'use client';

import { useEffect, useState } from 'react';

import { SelectAsync } from '@/components/Inputs/SelectInput';
import { listTowCompanies } from '@/app/_services/apartmentComplex.service';

const SelectTowCompany = ({ onChange, label }: any) => {
  const [towCompanies, setTowCompanies] = useState<any[]>([]);

  useEffect(() => {
    const fetchTowCompanies = async () => {
      const towCompanies = await listTowCompanies();
      setTowCompanies(towCompanies?.results || ([] as any));
      if (towCompanies?.results.length === 1) {
        const towCompany = towCompanies.results?.[0];
        onChange({
          value: towCompany?.id,
          _id: towCompany?.id,
          label: towCompany?.towCompany.companyName,
          ...towCompany,
        });
      }
    };
    fetchTowCompanies();
  }, []);

  const promiseOptions = async (search: string) => {
    const filter = search
      ? towCompanies?.filter((towCompany) => towCompany?.towCompany.companyName?.toLowerCase().includes(search?.toLowerCase()))
      : towCompanies;
    return filter?.map((towCompany) => ({
      value: towCompany?.id,
      _id: towCompany?.id,
      label: towCompany?.towCompany.companyName,
      ...towCompany,
    }));
  };

  return <SelectAsync key={JSON.stringify(towCompanies)} options={promiseOptions} onChange={onChange} label={label} />;
};

export default SelectTowCompany;
