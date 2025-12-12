'use client';

import { useEffect, useMemo, useState } from 'react';

import { Box } from '@chakra-ui/react';
import { CustomAlert } from '@/components/ui/CustomAlert';
import CustomTabs from '@/components/ui/tabs';
import { ListAvailableRenters } from './RenterSelect';
import { User } from '@/app/_types';
import { UserAdditionForm } from '../Forms/UserAddition';
import { useDebounce } from '@/app/_utils/useDebounced';
import { useFormContext } from 'react-hook-form';
import { useGetRenters } from '@/app/_hooks/useGetRenters';

export const RentersView = ({
  user,
  excludeIds = [],
  dontAttach,
  ...rest
}: {
  user: User;
  excludeIds?: string[];
  dontAttach?: boolean;
}) => {
  const { reset, watch } = useFormContext();
  const [existingRenters, setExistingRenters] = useState<User[]>([]);
  const { renters, isLoading } = useGetRenters([]);
  // const [alert, setAlert] = useState({ title: '', status: '', description: '' });
  const email = watch('email');
  const debouncedEmail = useDebounce(email, 500);

  const onChangeHandler = (value: any) => {
    if (value === 'swap-renter') {
      reset(
        {
          firstName: '',
          isNewUser: true,
          lastName: '',
          email: '',
          phoneNumber: '',
          time: new Date().toISOString(),
        },
        { keepDirty: true }
      );
      resetForm();
    }
    if (value === 'new-renter') {
      reset(
        {
          firstName: '',
          lastName: '',
          email: '',
          phoneNumber: '',
          time: new Date().toISOString(),
        },
        { keepDirty: true }
      );
    }
    if (value === 'update-renter') {
      reset(
        {
          firstName: user?.firstName,
          isNewUser: false,
          lastName: user?.lastName,
          email: user?.email,
          phoneNumber: user?.phoneNumber,
          time: new Date().toISOString(),
        },
        { keepDirty: true }
      );
    }
  };

  const resetForm = () => {};
  const AdditionalView = () => {
    return <ListAvailableRenters excludeIds={[...(excludeIds || []), user?.id]} label="All Existing Renters" {...rest} />;
  };
  return (
    <UserAdditionForm
      {...{ matchedContent: dontAttach? <></>: <AdditionalView /> }}
      userType="renter"
      user={user}
      key={JSON.stringify(watch('time' as any)) + 'create-renter'}
    />
    // <CustomTabs
    //   variant="line"
    //   onChangeHandler={onChangeHandler}
    //   items={[
    //     ...(!user?._id
    //       ? [
    //           {
    //             title: 'Create a new renter',
    //             value: 'new-renter',
    //             content: (
    //               <UserAdditionForm
    //                 additionalHeader={
    //                   <CustomAlert
    //                     status="info"
    //                     title="Creating a New Renter"
    //                     description="You’re about to create a brand-new renter and assign them to this apartment. Once created, the renter will appear under this unit."
    //                   />
    //                 }
    //                 userType="renter"
    //                 user={user}
    //                 key={JSON.stringify(watch('time' as any)) + 'create-renter'}
    //               />
    //             ),
    //           },
    //         ]
    //       : [
    //           {
    //             title: 'Update renter information',
    //             value: 'update-renter',
    //             content: (
    //               <UserAdditionForm
    //                 additionalHeader={
    //                   <CustomAlert
    //                     status="info"
    //                     title="Update Existing Renter"
    //                     description="You're updating details for the current renter assigned to this apartment. Make sure the information is accurate before saving."
    //                   />
    //                 }
    //                 userType="renter"
    //                 user={user}
    //                 key={JSON.stringify(watch('time' as any)) + 'update'}
    //               />
    //             ),
    //           },
    //           {
    //             title: 'Replace renter with a new one',
    //             value: 'swap-renter',
    //             content: (
    //               <UserAdditionForm
    //                 additionalHeader={
    //                   <CustomAlert
    //                     status="warning"
    //                     title="Swap Renter"
    //                     description="This will remove the current renter and assign a new one to the apartment. The existing renter’s occupants will be cleared, and their license plates will return to the apartment complex pool."
    //                   />
    //                 }
    //                 userType="renter"
    //                 user={user}
    //                 key={JSON.stringify(watch('time' as any)) + 'swap'}
    //               />
    //             ),
    //           },
    //         ]),
    //     {
    //       title: 'Assign an existing renter',
    //       value: 'attach-renter',
    //       content: (
    //         <Box>
    //           <CustomAlert
    //             status="info"
    //             title="Attach Existing Renter"
    //             description="Choose from a list of existing renters and assign one to this apartment. Click the 'Attach' button next to the renter you'd like to add."
    //           />
    //           <ListAvailableRenters excludeIds={[...(excludeIds || []), user?.id]} label="All Existing Renters" {...rest} />
    //         </Box>
    //       ),
    //     },
    //   ]}
    // />
  );
};
