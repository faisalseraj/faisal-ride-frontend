'use client';

import { Box, Button, Text } from '@chakra-ui/react';
import { useEffect, useMemo, useState } from 'react';

import ButtonComponent from '@/components/Buttons/Button';
import { CustomAlert } from '@/components/ui/CustomAlert';
import { CustomTable } from './Table';
import InputComponent from '@/components/Inputs/CustomInputField';
import { SelectAsync } from '@/components/Inputs/SelectInput';
import { User } from '@/app/_types';
import { availableRentersTable } from '../constants/TableFields';
import { queryUsersByType } from '@/app/_services/users.service';
import { useDebounce } from '@/app/_utils/useDebounced';
import { useFormContext } from 'react-hook-form';
import { useGetRenters } from '@/app/_hooks/useGetRenters';

const SelectRenter = ({ onChange, label, excludeIds, ...rest }: any) => {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    const fetchUsers = async () => {
      const users = await queryUsersByType('renter');
      const idsToString = excludeIds?.map((id: any) => id.toString());
      const filteredUsers = users?.results?.filter((user) => {
        return !idsToString?.includes(user?._id?.toString());
      });
      setUsers(filteredUsers || ([] as any));
    };
    if (users?.length === 0) {
      fetchUsers();
    }
  }, [excludeIds, users]);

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
    return filter
      ?.filter((u) => !u?.apartmentComplex && !u?.apartmentId)
      ?.map((user) => ({
        value: user?.id || user?._id,
        _id: user?.id || user?._id,
        label: `${user?.fullName} - ${user?.email}`,
        ...user,
      }));
  };

  return <SelectAsync key={JSON.stringify(users)} options={promiseOptions} onChange={onChange} label={label} {...rest} />;
};

export const ListAvailableRenters = ({ onChange, label, excludeIds, onClickAttach, ...rest }: any) => {
  // const [search, setSearch] = useState('');
  const { renters, isLoading } = useGetRenters(excludeIds);
  const form = useFormContext();
  const email = form.watch('email');
  const debouncedValue = useDebounce(email, 500);

  const searchedUsers = useMemo(() => {
    return renters?.filter((user) => {
      return (
        // user?.firstName?.toLowerCase().includes(debouncedValue?.toLowerCase()) ||
        // user?.lastName?.toLowerCase()?.includes(debouncedValue?.toLowerCase()) ||
        user?.email?.toLowerCase()?.includes(debouncedValue?.toLowerCase())
        // user?.phoneNumber?.toLowerCase()?.includes(debouncedValue?.toLowerCase())
      );
    });
  }, [renters, debouncedValue]);

  const alert = useMemo(
    () =>
      debouncedValue && searchedUsers && searchedUsers?.length > 0
        ? {
            title: 'We found renter(s) matching this email',
            status: 'info',
            description:
              "Review the list below. If the renter already exists, click 'Attach' to link them to this apartment.",
          }
        : undefined,
    [debouncedValue, searchedUsers]
  );

  return email !== '' &&debouncedValue !== '' && searchedUsers && searchedUsers?.length > 0 ? (
    <Box>
      <CustomAlert {...(alert as any)} />
      {/* <InputComponent name="search" label="Search" onChange={changeSearch} /> */}
      <CustomTable
        tableId="renter-select-table"
        resizable={true}
        fields={availableRentersTable}
        action={(data: any) => {
          return (
            <ButtonComponent color={'white'} bg="gray.500" onClick={() => onClickAttach(data)}>
              Attach this user
            </ButtonComponent>
          );
        }}
        items={searchedUsers ?? []}
        isLoading={isLoading}
      />
    </Box>
  ) : null;
};

export default SelectRenter;
