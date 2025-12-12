'use client';

import { useEffect, useState } from 'react';

import { SelectAsync } from '@/components/Inputs/SelectInput';
import { User } from '@/app/_types';
import { getMyTowCompanyEmployee } from '@/app/_services/users.service';

const SelectMyTowCompanyEmployee = ({ onChange, label, ...rest }: any) => {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    const fetchUsers = async () => {
      const users = await getMyTowCompanyEmployee();
      setUsers(users?.results || ([] as any));
    };
    fetchUsers();
  }, []);

  const promiseOptions = async (search: string) => {
    const filter = search
      ? users?.filter(
          (user) =>
            user?.firstName?.toLowerCase().includes(search?.toLowerCase()) ||
            user?.lastName?.toLowerCase()?.includes(search?.toLowerCase()) ||
            user?.email?.toLowerCase()?.includes(search?.toLowerCase()) ||
            user?.phoneNumber?.toLowerCase()?.includes(search?.toLowerCase())
        )
      : users;
    return filter?.map((user) => ({
      value: user?.id || user?._id,
      _id: user?.id || user?._id,
      label: `${user?.fullName} - ${user.email}`,
      ...user,
    }));
  };

  return <SelectAsync key={JSON.stringify(users)} options={promiseOptions} onChange={onChange} label={label} {...rest} />;
};

export default SelectMyTowCompanyEmployee;
