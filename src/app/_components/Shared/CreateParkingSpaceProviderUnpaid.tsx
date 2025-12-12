

'use client';

import { Fragment, useState } from 'react';

import { AddNewUser } from './AddNewUserUnApproved';
import ButtonComponent from '@/components/Buttons/Button';
import { useQueryClient } from '@tanstack/react-query';

export function CreateParkingSpaceProvider({ afterSubmit, params }: any) {
  const [newUser, setNewUser] = useState(false);
  // const params = useParams();
  const queryClient = useQueryClient();

  const afterSubmition = () => {
    setNewUser(false);
    afterSubmit();
  };

  return (
    <Fragment>
      {newUser && <AddNewUser afterSubmit={afterSubmition} userType={params.type as any} />}
      {params?.type === 'parking-spaces-provider-owner' ? (
        <ButtonComponent my={8} float={'right'} onClick={() => setNewUser(true)}>
          Create new Parking Spaces Provider
        </ButtonComponent>
      ) : null}
    </Fragment>
  );
}
