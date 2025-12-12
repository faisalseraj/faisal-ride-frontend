'use client';

import { IJurisdiction, queryJurisdictions } from '@/app/_services/jurisdiction.service';

import { BeatLoader } from 'react-spinners';
import { Box } from '@chakra-ui/react';
import { SelectAsync } from '@/components/Inputs/SelectInput';
import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

const SelectJurisdiction = ({ onChange, label, height, defaultValue, setAllLoaded }: any) => {
  const { data: jurisdictionsData, isLoading: loading } = useQuery({
    queryKey: ['jurisdictions', 100000],
    queryFn: () => queryJurisdictions({ page: 1, limit: 100000 }),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const jurisdictions = jurisdictionsData?.results || [];

  // Auto-select if only one jurisdiction
  useEffect(() => {
    if (jurisdictions.length === 1) {
      const jurisdiction = jurisdictions[0];
      onChange({
        value: jurisdiction?._id,
        _id: jurisdiction?._id,
        label: jurisdiction?.name,
        ...jurisdiction,
      });
    }
    if(jurisdictions.length > 0 && setAllLoaded) {
      setAllLoaded(true);
    }
  }, [jurisdictions, onChange]);

  const promiseOptions = async (search: string) => {
    const filter = search
      ? jurisdictions?.filter((jurisdiction) => jurisdiction.name.toLowerCase().includes(search.toLowerCase()))
      : jurisdictions;
    return filter?.map((jurisdiction) => ({
      value: jurisdiction?._id,
      _id: jurisdiction?._id,
      label: jurisdiction?.name,
      ...jurisdiction,
    }));
  };

  return loading ? (
    <Box display="flex" justifyContent="center" alignItems="center" h="46px">
      Please wait while we load the jurisdictions...
      <BeatLoader />
    </Box>
  ) : (
    <SelectAsync
      height={height}
      key={JSON.stringify(jurisdictions)}
      options={promiseOptions}
      onChange={onChange}
      defaultValue={defaultValue}
      label={label}
    />
  );
};

export default SelectJurisdiction;
