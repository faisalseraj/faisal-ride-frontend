'use client';

import { SelectAsync } from '@/components/Inputs/SelectInput';
import { USER_TYPE_OwnerAndRenter } from '@/app/_types';

const SelectUserType = ({ onChange, userType, label, ...rest }: any) => {


  const promiseOptions = async (search: string): Promise<any[]> => {
    const filter = search
      ? USER_TYPE_OwnerAndRenter?.filter((user) => user?.toLowerCase().includes(search?.toLowerCase()))
      : USER_TYPE_OwnerAndRenter;
    return Promise.resolve(
      filter?.map((user) => ({
        value: user || user,
        _id: user || user,
        label: user?.replaceAll('-owner', '').replaceAll('-', ' ').toUpperCase(),
      }))
    );
  };

  return <SelectAsync key={JSON.stringify(USER_TYPE_OwnerAndRenter)} options={promiseOptions} onChange={onChange} label={label} {...rest} />;
};

export default SelectUserType;
