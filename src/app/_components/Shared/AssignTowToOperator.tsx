'use client';

import {
  Alert,
  AlertDescription,
  AlertIndicator,
  AlertTitle,
  Badge,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Flex,
  HStack,
  Heading,
  Stack,
  Text,
  VStack,
  Wrap,
} from '@chakra-ui/react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { Fragment, useState } from 'react';
import { ILocation, ITowRequest, assignToTowOperator, forceAssignToTowOperator } from '@/app/_services/tow-requests.service';
import { Mail, MapPin, Phone } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { Avatar } from '@/components/ui/avatar';
import { Box } from '@chakra-ui/react';
import ButtonComponent from '@/components/Buttons/Button';
import { LocationsOnMap } from '../maps/TowOperatorsOnMap';
import React from 'react';
import { User } from '@/app/_services';
import { toaster } from '@/components/ui/toaster';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useFormContext } from 'react-hook-form';
import { useGetMyTowOperators } from '@/app/_hooks/useGetMyTowOperators';

interface TowOperatorCardProps {
  operator: any;
  onAssign?: (operator: any) => void;
}

interface TowOperatorCardProps {
  operator: any;
  onAssign?: (operator: any) => void;
  address: ILocation;
  onForceAssign?: () => void;
}

export default function TowOperatorCard({ operator, onAssign, address, onForceAssign }: TowOperatorCardProps) {
  // Theme-aware colors
  const cardBg = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.600', 'gray.300');
  const headingColor = useColorModeValue('gray.800', 'gray.100');
  const iconColor = useColorModeValue('gray.500', 'gray.400');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const shadowColor = useColorModeValue('md', 'dark-lg');
  const towBadgeVariant = useColorModeValue('solid', 'subtle');
  return (
    <Card.Root
      bg={cardBg}
      shadow={shadowColor}
      borderRadius="2xl"
      overflow="hidden"
      w="full"
      mt={2}
      p={4}
      border="1px solid"
      borderColor={borderColor}
    >
      <Flex direction={{ base: 'column', md: 'row' }} align="flex-start" gap={6} color={textColor}>
        {/* Avatar */}
        <Avatar name={operator?.fullName} src={operator?.image || undefined} size="xl" flexShrink={0} />

        {/* Operator Info */}
        <VStack align="start" gap={2} flex="1">
          <Wrap>
            <HStack gap={3}>
              <Heading fontSize="xl" color={headingColor}>
                {operator?.fullName}
              </Heading>
              <Badge colorScheme={operator?.isVerified ? 'green' : 'red'} variant={towBadgeVariant}>
                {operator?.isVerified ? 'Verified' : 'Unverified'}
              </Badge>
            </HStack>
            <HStack color={iconColor}>
              <MapPin size={16} />
              <Text>
                {address?.address} • {operator?.miles?.toFixed(1)} mi away
              </Text>
            </HStack>
          </Wrap>

          <Wrap>
            <Stack gap={2} fontSize="sm" mt={2}>
              <HStack color={iconColor}>
                <Phone size={16} />
                <Text>{operator?.phoneNumber || 'N/A'}</Text>
              </HStack>
              <HStack color={iconColor}>
                <Mail size={16} />
                <Text>{operator?.email}</Text>
              </HStack>
            </Stack>
            <Stack gap={2} fontSize="sm" mt={2}>
              <Text>
                <b>Last Login:</b> {operator?.lastLogin ? new Date(operator?.lastLogin).toLocaleString() : 'N/A'}
              </Text>
              <Text>
                <b>Current Login:</b> {operator?.currentLogin ? new Date(operator?.currentLogin).toLocaleString() : 'N/A'}
              </Text>
            </Stack>
          </Wrap>
        </VStack>

        {/* Actions */}

        <HStack gap={3} mt={4} justify="center">
          <ButtonComponent w={{ base: '49%', md: 'auto' }} onClick={onAssign}>
            Assign Job
          </ButtonComponent>

          <ButtonComponent w={{ base: '49%', md: 'auto' }} onClick={onForceAssign}>
            Force Assign
          </ButtonComponent>
        </HStack>
      </Flex>
    </Card.Root>
  );
}

export const AssignTowToOperator = ({
  onClose,
  onSuccess,
  towRequest,
  onDestinationRequired,
}: {
  onClose?: any;
  onSuccess: any;
  towRequest: ITowRequest;
  onDestinationRequired?: () => void;
  // licensePlates: string[];
  // images: string[];
}) => {
  const queryClient = useQueryClient();
  const [selectedOperator, setSelectedOperator] = useState<(User & { miles: any }) | null>(null);
  const [isOpenConfirmation, setIsOpenConfirmation] = useState(false);
  const [isForceAssign, setIsForceAssign] = useState(false);
  const { setValue, watch } = useFormContext();

  // Theme-aware colors
  const textColor = useColorModeValue('gray.600', 'gray.300');
  const headingColor = useColorModeValue('gray.800', 'gray.100');
  const accentColor = useColorModeValue('red.500', 'red.400');
  const { locations, getMiles } = useGetMyTowOperators({
    lat: Number(towRequest?.location?.lat),
    lng: Number(towRequest?.location?.lng),
  });
  // ✅ Auto-populate location when component mounts
  const { mutateAsync: assignToTowOperatorForTowing, isPending } = useMutation({
    mutationFn: async () => {
      if (!(towRequest?.id || towRequest?._id) || !selectedOperator?._id) {
        toaster.create({
          title: 'Error',
          description: 'Tow request id or assigned to is missing',
          type: 'error',
          duration: 10000,
        });
        return;
      }
      const assignmentData = {
        towRequestId: towRequest.id || towRequest._id,
        assignedTo: selectedOperator._id,
        towOperatorLocation: {
          ...watch('towOperatorLocation'),
          lat: String(watch('towOperatorLocation.lat')),
          lng: String(watch('towOperatorLocation.lng')),
        },
      };

      if (isForceAssign) {
        return await forceAssignToTowOperator(assignmentData);
      }
      return await assignToTowOperator(assignmentData);
    },
    onSuccess: (d) => {
      if (d?.id) {
        toaster.create({
          title: 'Success',
          description: isForceAssign
            ? 'Tow request has been forcefully assigned and set to ACCEPTED status'
            : 'Tow request has been successfully assigned',
          type: 'success',
          duration: 10000,
        });
        queryClient.invalidateQueries({
          predicate: ({ queryKey }) =>
            queryKey[0] === 'all tow requests' || queryKey[1] === (towRequest.id || towRequest._id),
        });
        onClose();
        // Trigger destination popup after assignment
        onDestinationRequired?.();
      }
    },
    onError: (error) => {
      toaster.create({
        title: 'Error',
        description: error?.message,
        type: 'error',
        duration: 10000,
      });
    },
  });
  const onSelectTowOperator = async (towOperator: User & { position: any }) => {
    const miles = await getMiles(towOperator.position, (type: any, data: any, miles: any) => {
      setValue('towOperatorLocation', { ...data, distance: String(miles.toFixed(2)) });
    });
    setSelectedOperator({ ...towOperator, miles });
    // setIsOpenConfirmation(true);
  };

  const Confirmation = () => {
    return (
      <>
        {isForceAssign && (
          <Alert.Root status="error" borderRadius="md" mb={4}>
            <AlertIndicator>
              <Text fontSize="xl">⚠️</Text>
            </AlertIndicator>
            <Box>
              <AlertTitle fontSize="md" fontWeight="bold">
                Force Assignment Warning
              </AlertTitle>
              <AlertDescription fontSize="sm">
                This tow request will be <strong>forcefully assigned</strong> to {selectedOperator?.fullName} and will be
                automatically set to <strong>ACCEPTED</strong> status. The tow operator will not be able to
                accept/reject/cancel this request. This action bypasses the normal assignment process.
              </AlertDescription>
            </Box>
          </Alert.Root>
        )}
        <Box color={textColor}>
          This request will get {isForceAssign ? 'forcefully ' : ''}assigned to the tow operator (
          {selectedOperator?.fullName}) who is{' '}
          <Text as="span" fontSize={'24px'} color={accentColor}>
            {(selectedOperator as any)?.miles?.toFixed('2')} miles{' '}
          </Text>{' '}
          away from the pickup point.{' '}
          {isForceAssign ? (
            <Text as="span" fontWeight="bold" color="red.500">
              The request will be set to ACCEPTED status immediately.
            </Text>
          ) : (
            'This assignment will notify the tow operator to come and pick up the vehicle.'
          )}
        </Box>
        <MainFooter mt={8}>
          <ButtonComponent
            mr={4}
            onClick={() => {
              setIsOpenConfirmation(false);
              setIsForceAssign(false);
            }}
          >
            No
          </ButtonComponent>
          <ButtonComponent
            className={isForceAssign ? undefined : 'gradient-btn'}
            bg={isForceAssign ? 'red.500 !important' : 'blue.500 !important'}
            isLoading={isPending}
            onClick={() => assignToTowOperatorForTowing()}
            disabled={!watch('towOperatorLocation')} // disable until location is ready
          >
            {isForceAssign ? 'Force Assign' : 'Confirm'}
          </ButtonComponent>
        </MainFooter>
      </>
    );
  };
  return (
    <Fragment>
      <DialogComponent
        title={
          isForceAssign ? '⚠️ Force Assign Tow Request' : 'Are you sure you want to assign this request to the Tow operator'
        }
        size="md"
        isOpen={isOpenConfirmation}
        onOpenChange={() => {
          setIsOpenConfirmation(false);
          setIsForceAssign(false);
        }}
      >
        <Confirmation />
      </DialogComponent>
      {/* <SelectMyTowCompanyEmployee label="Select Tow Operator" onChange={onSelectTowOperator} /> */}
      <DialogComponent size={'xl'} isOpen={true} onOpenChange={onClose} title={'Tow Operators'}>
        <LocationsOnMap
          pickup={{
            lat: Number(towRequest.location.lat),
            lng: Number(towRequest.location.lng),
          }}
          onClick={onSelectTowOperator}
          locations={locations}
        />
        {selectedOperator?._id && (
          <>
            <TowOperatorCard
              operator={selectedOperator}
              address={watch('towOperatorLocation')}
              onAssign={() => {
                setIsForceAssign(false);
                setIsOpenConfirmation(true);
              }}
              onForceAssign={() => {
                setIsForceAssign(true);
                setIsOpenConfirmation(true);
              }}
            />
      
          </>
        )}
      </DialogComponent>
    </Fragment>
  );
};
