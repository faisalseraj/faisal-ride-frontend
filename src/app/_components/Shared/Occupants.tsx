import { AddUpdateOccupant, useDeleteOccupant } from './AddUpdateOccupant';
import { Box, Card, Flex, Grid, IconButton, Stack, Text, Wrap } from '@chakra-ui/react';
import { Edit, Plus, Trash } from 'lucide-react';
import { Fragment, useMemo, useState } from 'react';
import { Radio, RadioGroup } from '@/components/ui/radio';

import ButtonComponent from '@/components/Buttons/Button';
import { ConfirmationDialog } from './Confirmation';
import { Empty } from './Table';
import { IApartment } from '@/app/_services/apartmentComplex.service';
import { IOccupant } from '@/app/_types';
import { Tooltip } from '@/components/ui/tooltip';

type OccupantListProps = {
  occupants?: IOccupant[];
  allOccupants?: IOccupant[];
  renter: string;
  apartmentComplex: string;
  apartmentId: string;
};

export const OccupantCard: React.FC<{
  occupant: IOccupant;
  attachOnly?: boolean;
  renter: any;
  onClick: any;
  isLoading?: boolean;
}> = ({ occupant, attachOnly, renter, onClick, isLoading }) => {
  return (
    <Fragment>
      <Card.Root mt={4} width="100%" maxW="md" bg="white" shadow="md" borderRadius="lg">
        <Card.Body gap="3" color="gray.700">
          {/* <Avatar.Root size="lg" shape="rounded">
          <Avatar.Fallback name={`${occupant.firstName} ${occupant.lastName}`} />
        </Avatar.Root> */}

          <Wrap justifyContent={'space-between'}>
            <Card.Title mt="1" color="gray.700" textTransform={'capitalize'}>
              {occupant.firstName} {occupant.lastName}{' '}
              {occupant.relation && (
                <Text as="span" fontSize="sm" color="gray.500">
                  ({occupant.relation})
                </Text>
              )}
            </Card.Title>
            {attachOnly ? (
              <Tooltip content="By clicking on this button, the occupant will be attached to this apartment. This will link the occupant to the apartment and make it visible to the renter.">
                <>
                  <ButtonComponent isLoading={isLoading} onClick={() => onClick(occupant, 'attach')}>
                    Attach to Apartment <Plus />
                  </ButtonComponent>
                </>
              </Tooltip>
            ) : (
              <Fragment>
                <Wrap>
                  <Tooltip content="By clicking on this button, the OCCUPANT'S DETAILS will be edited. Please fill out the form with the correct details and click submit.">
                    <IconButton onClick={() => onClick(occupant, 'edit')}>
                      <Edit color="green" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip content="By clicking on this button, the occupant will be detached from the apartment and moved to the list of available occupants. The renter will no longer see the occupant attached to the apartment.">
                    <IconButton onClick={() => onClick(occupant, 'delete')}>
                      <Trash color="red" />
                    </IconButton>
                  </Tooltip>
                </Wrap>
              </Fragment>
            )}
          </Wrap>
          {/* <Box pt="2" gap="2" display="grid" bg="green"> */}
          <Wrap justify="space-between" maxW={'100%'}>
            <Text color="gray.600" fontWeight="medium">
              DOB:
            </Text>
            <Text
              fontSize="sm"
              color="gray.800"
              textAlign="right"
              // noOfLines={1}
              overflow="hidden"
              textOverflow="ellipsis"
              whiteSpace="nowrap"
              maxW={'100%'}
            >
              {' '}
              {occupant.dob || 'N/A'}
            </Text>
          </Wrap>

          {/* <Flex justify="space-between">
            <Text color="gray.600" fontWeight="medium">Apartment ID:</Text>
            <Text>{occupant.apartmentId}</Text>
          </Flex> */}
          {/* </Bo  x> */}
        </Card.Body>
      </Card.Root>
    </Fragment>
  );
};

export const OccupantList: React.FC<OccupantListProps & { apartment: IApartment; disabled?: boolean }> = ({
  allOccupants,
  renter,
  apartmentComplex,
  apartmentId,
  apartment,
  disabled,
}) => {
  const [deleteType, setDeleteType] = useState('detached');
  const [occupant, setOccupant] = useState<{ occupant: IOccupant; type: 'edit' | 'delete' | 'new' | '' }>({
    occupant: {} as IOccupant,
    type: '',
  });
  const occupants =
    allOccupants?.filter((occupant: any) => occupant.apartmentId?.toString() === apartmentId.toString()) ?? [];

  const onClick = (occupant: IOccupant, type: 'edit' | 'delete') => {
    setOccupant({ occupant, type });
  };

  const isAllowedMoreOccupants = useMemo(() => {
    if (apartment?.maxOccupantsAllowed) {
      return occupants.length < apartment.maxOccupantsAllowed;
    }
    return false;
  }, [occupants, apartmentId, apartment?.maxOccupantsAllowed, apartment]);

  const { isPending, removeOccupant } = useDeleteOccupant(() => setOccupant({} as any));
  return (
    <Box py={12}>
      <Wrap alignItems={'center'} justifyContent={'space-between'}>
        <Text fontSize={'lg'} fontWeight={'medium'} color="gray.700" mb={4}>
          Occupants
        </Text>
        {isAllowedMoreOccupants && (
          <ButtonComponent disabled={disabled} onClick={() => setOccupant({ occupant: {} as IOccupant, type: 'new' })}>
            Add new occupant
          </ButtonComponent>
        )}
      </Wrap>
      {(occupant?.type === 'edit' || occupant?.type === 'new') && (
        <AddUpdateOccupant
          occupant={occupant?.occupant}
          availableOccupants={
            allOccupants?.filter(
              (occupant: any) =>
                occupant?.apartmentComplex?.toString() === apartmentComplex?.toString() &&
                occupant.apartmentId?.toString() !== apartmentId.toString()
            ) ?? []
          }
          apartmentComplex={apartmentComplex}
          apartmentId={apartmentId}
          renter={renter}
          afterSubmit={() => {
            setOccupant({} as any);
          }}
        />
      )}

      {occupant?.occupant?._id && occupant?.type === 'delete' && (
        <ConfirmationDialog
          confirmText={`Yes, ${deleteType === 'detached' ? 'Detach' : 'Delete'} Occupant`}
          rejectText="Cancel"
          isLoading={isPending}
          onHide={() => setOccupant({} as any)}
          onConfirm={() => {
            if (deleteType === 'permanent' || deleteType === 'detached') {
              removeOccupant({
                renterId: renter,
                occupantId: occupant?.occupant?._id as any,
                type: deleteType,
              });
            } else {
              alert("Please choose a valid delete type: 'Detached' or 'Permanent'.");
            }
          }}
          onReject={() => setOccupant({} as any)}
          title="Confirm Occupant Removal"
        >
          Are you sure you want to proceed with removing this occupant?
          <br />
          <br />
          Choose the removal type below:
          <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
            <li>
              <strong>Detached:</strong> Temporarily removes the occupant from this apartment. They can be re-attached later.
            </li>
            <li>
              <strong>Permanent:</strong> Completely deletes the occupant and all associated data. This action is
              irreversible.
            </li>
          </ul>
          <Stack textAlign="center" mt={4}>
            <RadioGroup colorPalette="blue" onChange={(event: any) => setDeleteType(event.target.value)} value={deleteType}>
              <Stack direction="row" gap={4}>
                <Radio value="detached">Detach</Radio>
                <Radio value="permanent">Delete Permanently</Radio>
              </Stack>
            </RadioGroup>
          </Stack>
        </ConfirmationDialog>
      )}

      {occupants.length === 0 && (
        <Empty title="No Occupants Found" description="Add occupants to this apartment by clicking on the button" />
      )}
      <Grid gap={4} templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', xl: 'repeat(3, 1fr)' }}>
        {(occupants ?? [])?.map((occupant) => (
          <OccupantCard onClick={disabled ? () => {} : onClick} key={occupant._id} occupant={occupant} renter={renter} />
        ))}
      </Grid>
    </Box>
  );
};
