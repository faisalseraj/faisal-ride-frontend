'use client';

import { Badge, Box, Flex, HStack, IconButton, Image, SimpleGrid, Tag, Text, VStack } from '@chakra-ui/react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { Expand, MapPin } from 'lucide-react';
import { Fragment, useCallback, useEffect, useState } from 'react';
import { ITowRequest, assignToTowOperator, followUpTowRequest } from '@/app/_services/tow-requests.service';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import ButtonComponent from '@/components/Buttons/Button';
import { ChatButton } from '../Chat';
import EnhancedTowRequestMap from '../maps/EnhancedTowRequestMap';
import Link from 'next/link';
import ReassignTowRequest from './ReassignTowRequest';
import SelectMyTowCompanyEmployee from './GetMyTowCompanyEmployee';
import { TowRequestStatusUpdater } from './TowRequestStatusUpdater';
import { format } from 'date-fns';
import { routes } from '@/app/_routes/routes';
import { statusConfig } from './TowRequestsTable';
import { toaster } from '@/components/ui/toaster';
import { useSelf } from '@/app/_hooks/useSelf';
import { useTowRequestRedirect } from '@/app/_hooks/useTowRequestRedirect';

export const TowRequestDetails = ({
  towRequest,
  extraButton = true,
  defaultOpen = false,
  onClose,
}: {
  towRequest: ITowRequest;
  defaultOpen?: boolean;
  extraButton?: boolean;
  onClose?: () => void;
}) => {
  const { self } = useSelf();
  const queryClient = useQueryClient();
  const [assignedTo, setAssignedTo] = useState('');
  const [isReassignOpen, setIsReassignOpen] = useState(false);
  const [isMapFullscreen, setIsMapFullscreen] = useState(false);

  // Follow-up mutation for parking space providers
  const { mutateAsync: onFollowUp, isPending: isFollowUpPending } = useMutation({
    mutationFn: async ({ towRequestId }: { towRequestId: string }) => {
      if (!towRequestId) {
        toaster.create({
          title: 'Error',
          description: 'Tow request id is missing',
          type: 'error',
          duration: 10000,
        });
        return;
      }
      return await followUpTowRequest({ towRequestId });
    },
    onSuccess: (d: any) => {
      toaster.create({
        title: 'Success',
        description: d.message || 'Follow-up request sent successfully',
        type: 'success',
        duration: 10000,
      });
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) =>
          queryKey[0] === 'all tow requests' ||
          queryKey[0] === 'all TowRequests' ||
          queryKey[0] === 'tow-request' ||
          queryKey[1] === towRequest.id ||
          queryKey[1] === towRequest._id,
      });
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error',
        description: error?.message || 'Failed to send follow-up request',
        type: 'error',
        duration: 10000,
      });
    },
  });

  // Handle redirect for completed/cancelled requests
  useTowRequestRedirect(towRequest);

  // Determine user type and permissions
  const isTowCompanyUser = self?.userType?.includes('tow-company');
  const isTowOperatorUser = self?.isTowOperator;
  const isTowManagerUser = self?.userType?.includes('tow-company-manager') || self?.userType?.includes('tow-company-owner');
  const isParkingSpaceProvider = self?.userType?.includes('parking-spaces-provider');
  const isAdmin = self?.userType?.includes('admin');
  const isSuperAdmin = self?.isSuperAdmin;

  // Auto-select operator for self
  useEffect(() => {
    if (self?.userType === 'tow-company-employee' && self.isTowOperator && self?.id !== assignedTo) {
      setAssignedTo(self.id!);
    }
  }, [self, assignedTo]);

  // Assign operator mutation
  const { mutateAsync: assignToTowOperatorForTowing, isPending } = useMutation({
    mutationFn: async () => {
      if (!(towRequest.id || towRequest._id) || !assignedTo) {
        toaster.create({
          title: 'Error',
          description: 'Tow request id or assigned operator is missing',
          type: 'error',
          duration: 10000,
        });
        return;
      }
      return await assignToTowOperator({ towRequestId: towRequest.id || towRequest._id, assignedTo });
    },
    onSuccess: (d) => {
      if (d?.id) {
        toaster.create({
          title: 'Success',
          description: 'Tow request successfully assigned',
          type: 'success',
          duration: 10000,
        });
        queryClient.invalidateQueries({
          predicate: ({ queryKey }) => queryKey[0] === 'all tow requests',
        });
        onClose?.();
      }
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error',
        description: error?.message,
        type: 'error',
        duration: 10000,
      });
    },
  });

  // State
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const status = statusConfig[towRequest.status];

  // Helpers
  const renderChargeRow = useCallback(
    (label: string, item?: { quantity?: number | null; price?: number | null }, subTotal?: number | null) => {
      if (subTotal) {
        return (
          <HStack justify="space-between">
            <Text>{label}</Text>
            <Text fontWeight="medium">{subTotal}</Text>
          </HStack>
        );
      }
      if (!item || (!item.quantity && !item.price)) return null;
      const total = (item.quantity ?? 0) * (item.price ?? 0);
      return (
        <HStack justify="space-between">
          <Text>{label}</Text>
          <Text fontWeight="medium">
            {item.quantity} × {item.price} = {total.toFixed(2)}
          </Text>
        </HStack>
      );
    },
    []
  );

  // Handlers
  const handleDialogToggle = useCallback(() => {
    setIsOpen(!isOpen);
    onClose?.();
  }, [isOpen, onClose]);

  const handleMapFullscreenToggle = useCallback(() => {
    setIsMapFullscreen(!isMapFullscreen);
    // if(isMapFullscreen) {
    //   onClose?.();
    // }
  }, [isOpen, onClose]);

  const handleAssign = useCallback(() => {
    assignToTowOperatorForTowing();
  }, [assignToTowOperatorForTowing]);

  // Role-based views
  const isPSP =
    self?.userType === 'parking-spaces-provider-owner' ||
    self?.userType === 'parking-spaces-provider-manager' ||
    self?.userType === 'parking-spaces-provider-employee';

  const canReassign = isTowManagerUser && towRequest.status === 'ASSIGNED' && towRequest.assignedTo;

  return (
    <Fragment>
      {isOpen && (
        <DialogComponent
          size="xl"
          isOpen={isOpen}
          onOpenChange={isMapFullscreen ? handleMapFullscreenToggle : handleDialogToggle}
          title={`Tow Request Details (${towRequest?.id || towRequest?._id})`}
        >
          <VStack align="stretch" gap={4}>
            {/* Location Map - Facebook Cover Style */}
            <Box
              position="relative"
              borderRadius="lg"
              overflow="hidden"
              height="280px"
              bg="gray.100"
              mb={6}
              boxShadow="lg"
              border="1px solid"
              borderColor="gray.200"
            >
              <EnhancedTowRequestMap towRequest={towRequest} showLiveLocation={true} height="280px" />

              {/* Top gradient overlay */}
              <Box
                position="absolute"
                top={0}
                left={0}
                right={0}
                height="60px"
                bg="linear-gradient(to bottom, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.2) 70%, transparent 100%)"
                pointerEvents="none"
              />

              {/* Bottom gradient overlay */}
              <Box
                position="absolute"
                bottom={0}
                left={0}
                right={0}
                height="80px"
                bg="linear-gradient(to top, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.2) 70%, transparent 100%)"
                pointerEvents="none"
              />

              {/* Top right status badge */}
              <Box position="absolute" top={4} right={4} pointerEvents="none">
                <Badge
                  colorScheme={status?.chakraStatus ?? 'gray'}
                  variant="solid"
                  fontSize="sm"
                  px={3}
                  py={1}
                  borderRadius="full"
                  boxShadow="md"
                >
                  {status?.label}
                </Badge>
              </Box>

              {/* Center content overlay */}
              {/* <Box
                position="absolute"
                top="50%"
                left="50%"
                transform="translate(-50%, -50%)"
                textAlign="center"
                color="white"
                pointerEvents="none"
              >
                <VStack gap={3}>
                  <Flex alignItems="center" gap={3}>
                    <Box
                      p={3}
                      bg="rgba(255,255,255,0.2)"
                      borderRadius="full"
                      backdropFilter="blur(10px)"
                    >
                      <MapPin size={28} />
                    </Box>
                    <VStack gap={1} align="start">
                      <Text fontWeight="bold" fontSize="2xl" textShadow="0 2px 4px rgba(0,0,0,0.5)">
                        Service Locations
                      </Text>
                      <Text fontSize="sm" opacity={0.9} textShadow="0 1px 2px rgba(0,0,0,0.5)">
                        {towRequest?.location?.address ? 'Pickup & Destination' : 'Location Details'}
                      </Text>
                    </VStack>
                  </Flex>
                </VStack>
              </Box>
               */}
              {/* Fullscreen button */}
              <IconButton
                position="absolute"
                top={4}
                left={4}
                aria-label="Open map in fullscreen"
                size="md"
                bg="rgba(255,255,255,0.9)"
                color="gray.700"
                _hover={{ bg: 'white', transform: 'scale(1.05)' }}
                onClick={handleMapFullscreenToggle}
                pointerEvents="auto"
                boxShadow="lg"
                borderRadius="full"
                backdropFilter="blur(10px)"
                transition="all 0.2s"
              >
                <Expand size={18} />
              </IconButton>
            </Box>

            {/* License Plates - All users can see */}
            <Box>
              <Text fontWeight="semibold" mb={1}>
                License Plates
              </Text>
              <HStack gap={4} wrap="wrap">
                {towRequest.licensePlates.map((lp, idx) => (
                  <VStack key={lp.plateText || idx} gap={1} align="center">
                    <Text fontSize="sm">{lp.plateText}</Text>
                    <Image src={lp.croppedImage} maxW="120px" borderRadius="md" />
                  </VStack>
                ))}
              </HStack>
            </Box>
            <Box border="1px solid gray.600" />

            {/* Location Information - Different views based on user type */}
            <Box>
              <Text fontWeight="semibold" mb={3}>
                Location Information
              </Text>
              <SimpleGrid columns={{ base: 1, md: 2 }} gap={4}>
                {/* Pickup Location - All users can see */}
                <Box>
                  <Text fontWeight="medium" color="gray.600" fontSize="sm">
                    Pickup Location
                  </Text>
                  <Text>{towRequest.location?.address || 'Not specified'}</Text>
                </Box>

                {/* Destination - Tow managers and admins can see */}
                {(isTowManagerUser || isAdmin || isSuperAdmin) && (
                  <Box>
                    <Text fontWeight="medium" color="gray.600" fontSize="sm">
                      Destination
                    </Text>
                    <Text>{towRequest.destination?.address || 'Not assigned'}</Text>
                  </Box>
                )}

                {/* Tow Operator Location - Tow managers and admins can see */}
                {(isTowManagerUser || isAdmin || isSuperAdmin) && towRequest.towOperatorLocation && (
                  <Box>
                    <Text fontWeight="medium" color="gray.600" fontSize="sm">
                      {self?.isTowOperator ? 'Your location' : 'Tow Operator Location'}
                    </Text>
                    <Text>{towRequest.towOperatorLocation.address}</Text>
                  </Box>
                )}

                {/* Live Location - Tow managers and admins can see */}
                {(isTowManagerUser || isAdmin || isSuperAdmin) && (towRequest as any).liveLocation && (
                  <Box>
                    <Text fontWeight="medium" color="gray.600" fontSize="sm">
                      Live Location
                    </Text>
                    <Text>{(towRequest as any).liveLocation.address || 'Live tracking active'}</Text>
                  </Box>
                )}
              </SimpleGrid>
            </Box>

            {/* Assignment Information - Tow managers and admins */}
            {(isTowManagerUser || isAdmin || isSuperAdmin) && (
              <>
                <Box border="1px solid gray.600" />
                <Box>
                  <Text fontWeight="semibold" mb={3}>
                    Assignment Information
                  </Text>
                  <SimpleGrid columns={{ base: 1, md: 2 }} gap={4}>
                    <Box>
                      <Text fontWeight="medium" color="gray.600" fontSize="sm">
                        Assigned To
                      </Text>
                      <Text>{towRequest.assignedTo ? towRequest.assignedToName || 'Unknown Operator' : 'Not assigned'}</Text>
                    </Box>
                    <Box>
                      <Text fontWeight="medium" color="gray.600" fontSize="sm">
                        Assigned At
                      </Text>
                      <Text>
                        {(towRequest as any).assignedAt
                          ? format(new Date((towRequest as any).assignedAt), 'PP • p')
                          : 'Not assigned'}
                      </Text>
                    </Box>
                  </SimpleGrid>

                  {/* Assignment Controls for Tow Managers */}
                  {/* {isTowManagerUser && !towRequest.assignedTo && (
                    <Box mt={3}>
                      <SelectMyTowCompanyEmployee
                        label="Assign Tow Operator"
                        onChange={(d: any) => setAssignedTo(d.value)}
                      />
                    </Box>
                  )} */}
                </Box>
              </>
            )}

            {/* Requester Information - Admins and Super Admins */}
            {(isAdmin || isSuperAdmin) && (
              <>
                <Box border="1px solid gray.600" />
                <Box>
                  <Text fontWeight="semibold" mb={3}>
                    Requester Information
                  </Text>
                  <SimpleGrid columns={{ base: 1, md: 2 }} gap={4}>
                    <Box>
                      <Text fontWeight="medium" color="gray.600" fontSize="sm">
                        Requester Name
                      </Text>
                      <Text>{towRequest.requesterName || 'Not specified'}</Text>
                    </Box>
                    <Box>
                      <Text fontWeight="medium" color="gray.600" fontSize="sm">
                        Requester Phone
                      </Text>
                      <Text>{towRequest.requesterPhoneNumber || 'Not specified'}</Text>
                    </Box>
                    <Box>
                      <Text fontWeight="medium" color="gray.600" fontSize="sm">
                        Requester Email
                      </Text>
                      <Text>{towRequest.requesterEmail || 'Not specified'}</Text>
                    </Box>
                    <Box>
                      <Text fontWeight="medium" color="gray.600" fontSize="sm">
                        Company
                      </Text>
                      <Text>{(towRequest as any).companyName || 'Not specified'}</Text>
                    </Box>
                  </SimpleGrid>
                </Box>
              </>
            )}

            {/* Status and Timeline Information */}
            <Box border="1px solid gray.600" />
            <Box>
              <Text fontWeight="semibold" mb={3}>
                Status & Timeline
              </Text>
              <SimpleGrid columns={{ base: 1, md: 2 }} gap={4}>
                <Box>
                  <Text fontWeight="medium" color="gray.600" fontSize="sm">
                    Current Status
                  </Text>
                  <Tag.Root colorScheme={status?.chakraStatus ?? 'gray'}>{status?.label}</Tag.Root>
                </Box>
                <Box>
                  <Text fontWeight="medium" color="gray.600" fontSize="sm">
                    Created At
                  </Text>
                  <Text>{towRequest.createdAt ? format(new Date(towRequest.createdAt), 'PP • p') : 'Not available'}</Text>
                </Box>
                {(towRequest as any).updatedAt && (
                  <Box>
                    <Text fontWeight="medium" color="gray.600" fontSize="sm">
                      Last Updated
                    </Text>
                    <Text>{format(new Date((towRequest as any).updatedAt), 'PP • p')}</Text>
                  </Box>
                )}
                {(isAdmin || isSuperAdmin) && (towRequest as any).completedAt && (
                  <Box>
                    <Text fontWeight="medium" color="gray.600" fontSize="sm">
                      Completed At
                    </Text>
                    <Text>{format(new Date((towRequest as any).completedAt), 'PP • p')}</Text>
                  </Box>
                )}
              </SimpleGrid>
            </Box>

            {/* Vehicle Information - All users can see */}
            <Box border="1px solid gray.600" />
            <Box>
              <Text fontWeight="semibold" mb={3}>
                Vehicle Information
              </Text>
              <SimpleGrid columns={{ base: 1, md: 2 }} gap={4}>
                <Box>
                  <Text fontWeight="medium" color="gray.600" fontSize="sm">
                    Year
                  </Text>
                  <Text>{towRequest.vehicleYear || 'Not specified'}</Text>
                </Box>
                <Box>
                  <Text fontWeight="medium" color="gray.600" fontSize="sm">
                    Make
                  </Text>
                  <Text>{towRequest.vehicleMake || 'Not specified'}</Text>
                </Box>
                <Box>
                  <Text fontWeight="medium" color="gray.600" fontSize="sm">
                    Model
                  </Text>
                  <Text>{towRequest.vehicleModel || 'Not specified'}</Text>
                </Box>
                <Box>
                  <Text fontWeight="medium" color="gray.600" fontSize="sm">
                    Color
                  </Text>
                  <Text>{towRequest.vehicleColor || 'Not specified'}</Text>
                </Box>
                {(isTowCompanyUser || isAdmin || isSuperAdmin) && (
                  <>
                    <Box>
                      <Text fontWeight="medium" color="gray.600" fontSize="sm">
                        VIN
                      </Text>
                      <Text>{towRequest.vin || 'Not specified'}</Text>
                    </Box>
                    <Box>
                      <Text fontWeight="medium" color="gray.600" fontSize="sm">
                        Odometer
                      </Text>
                      <Text>{towRequest.odometer || 'Not specified'}</Text>
                    </Box>
                  </>
                )}
              </SimpleGrid>
            </Box>

            {/* Charges - Different visibility based on user type */}
            {towRequest.charges && towRequest.towType === 'Consent' && (
              <Box>
                <Text fontWeight="semibold" mb={3}>
                  {'Charges'}
                </Text>
                <VStack align="stretch" gap={2}>
                  {/* Check if this is a consent-based tow */}
                  {(towRequest as any).towType === 'Consent' ? (
                    // For consent-based tows, only show the consentTowFee
                    <>
                      <HStack justify="space-between">
                        <Text>Tow/Hook Fee</Text>
                        <Text fontWeight="medium">${(towRequest.charges.consentTowFee ?? 0).toFixed(2)}</Text>
                      </HStack>
                      <Box borderTop="1px solid" borderColor="gray.300" pt={2} mt={2}>
                        <HStack justify="space-between">
                          <Text>Total</Text>
                          <Text fontWeight="medium">${(towRequest.charges.consentTowFee ?? 0).toFixed(2)}</Text>
                        </HStack>
                      </Box>
                    </>
                  ) : (
                    // For PPI and other tow types, show all charges
                    <>
                      {/* Basic charges - All users can see */}
                      {renderChargeRow('Unloaded Mileage', towRequest.charges.unloadedEnrouteMileage)}
                      {renderChargeRow('Loaded Mileage', towRequest.charges.loadedHookedMileage)}

                      {/* Additional charges - Tow company users and admins can see */}
                      {(isTowCompanyUser || isAdmin || isSuperAdmin) && (
                        <>
                          {renderChargeRow('Impound Fee', towRequest.charges.impoundFee)}
                          {renderChargeRow('Private Property Tow Fee', towRequest.charges.privatePropertyTowFee)}
                          {renderChargeRow('Notification Fee', towRequest.charges.notificationFee)}
                          {renderChargeRow('Daily Impound Rate', towRequest.charges.dailyImpoundRate)}
                        </>
                      )}

                      {/* Total - All users can see */}
                      <Box borderTop="1px solid" borderColor="gray.300" pt={2} mt={2}>
                        {renderChargeRow('Total', {}, towRequest.charges.subTotal!)}
                      </Box>
                    </>
                  )}
                </VStack>
              </Box>
            )}
          </VStack>

          <MainFooter mt={8}>
            {/* Chat Button - Show for all active requests */}
            {towRequest.status !== 'CANCELLED' && (
              <ChatButton towRequestId={towRequest?.id || towRequest?._id || ''} className="w-full mb-2" />
            )}

            {/* Invoice Button - Show for completed/cancelled requests */}
            {(towRequest.status === 'COMPLETED' || towRequest.status === 'CANCELLED') && (
              <Link href={routes.towRequest.invoice(towRequest?.id || towRequest?._id || '')} prefetch={true} passHref>
                <ButtonComponent bg="purple.500 !important" color="white" _hover={{ bg: 'purple.600 !important' }}>
                  {isParkingSpaceProvider ? 'View Service Summary' : 'View Invoice'}
                </ButtonComponent>
              </Link>
            )}

            {/* Tow Manager actions */}
            {isTowManagerUser && (
              <>
                {/* Assign operator */}
                {!towRequest.assignedTo && (
                  <ButtonComponent
                    // disabled={!(towRequest.id || towRequest._id) || !assignedTo}
                    className="gradient-btn"
                    bg="blue.500 !important"
                    isLoading={isPending}
                    {...{ as: Link, href: routes.towRequest.details(towRequest.id || towRequest._id || '') }}
                    // onClick={handleAssign}
                  >
                    Assign to Operator
                  </ButtonComponent>
                )}

                {/* Reassign operator */}
                {canReassign && (
                  <ButtonComponent bg="green.500 !important" onClick={() => setIsReassignOpen(true)}>
                    Reassign to Different Operator
                  </ButtonComponent>
                )}
              </>
            )}

            {/* Tow Operator actions */}
            {isTowOperatorUser && towRequest.assignedTo === self?.id && (
              <TowRequestStatusUpdater
                vin={towRequest.vin}
                towRequestId={towRequest.id! || towRequest._id!}
                currentStatus={towRequest.status}
                assigneeId={towRequest.assignedTo}
                currentUserId={self?.id}
                onClose={onClose}
                destination={towRequest.destination}
                isVehiclePickedUp={towRequest.isVehiclePickedUp}
              />
            )}

            {/* Admin/Super Admin actions */}
            {(isAdmin || isSuperAdmin) && (
              <>
                {/* View all details */}
                <ButtonComponent
                  w="100%"
                  bg="gray.500 !important"
                  color="white"
                  _hover={{ bg: 'gray.600 !important' }}
                  onClick={() => {
                    // Could add admin-specific actions here
                    console.log('Admin view - all details visible');
                  }}
                >
                  Admin View - All Details
                </ButtonComponent>
              </>
            )}

            {/* Parking Space Provider actions */}
            {isParkingSpaceProvider && (
              <>
                {/* Follow-up button */}
                <ButtonComponent
                  bg="blue.500 !important"
                  color="white"
                  _hover={{ bg: 'blue.600 !important' }}
                  isLoading={isFollowUpPending}
                  loadingText="Sending Follow-up..."
                  onClick={() => {
                    const towRequestId = towRequest.id || towRequest._id;
                    if (towRequestId) {
                      onFollowUp({ towRequestId });
                    }
                  }}
                >
                  Send Follow-up
                </ButtonComponent>
              </>
            )}
          </MainFooter>
        </DialogComponent>
      )}

      {/* Reassign Modal */}
      <ReassignTowRequest
        isOpen={isReassignOpen}
        onClose={() => setIsReassignOpen(false)}
        towRequest={towRequest}
        onSuccess={() => {
          // Refresh the tow request data
          queryClient.invalidateQueries({
            predicate: ({ queryKey }) => queryKey[0] === 'tow-request' && queryKey[1] === (towRequest.id || towRequest._id),
          });
        }}
      />

      {/* Fullscreen Map Modal */}
      {isMapFullscreen && (
        <Box
          position="fixed"
          top={0}
          left={0}
          width="100vw"
          height="100vh"
          bg="white"
          zIndex={9999}
          display="flex"
          flexDirection="column"
        >
          {/* Header */}
          <Flex p={4} bg="blue.600" color="white" alignItems="center" justifyContent="space-between" boxShadow="md">
            {/* <HStack gap={3}>
              <MapPin size={20} />
              <Text fontSize="lg" fontWeight="bold">
                Service Locations - Full View
              </Text>
            </HStack> */}
            <IconButton
              aria-label="Close fullscreen map"
              size="sm"
              bg="white"
              color="blue.600"
              cursor={'pointer'}
              _hover={{ bg: 'gray.50' }}
              zIndex={999999}
              onClick={() => setIsMapFullscreen(false)}
            >
              <Expand size={16} />
            </IconButton>
          </Flex>

          {/* Map Container */}
          <Box flex={1} position="relative">
            <EnhancedTowRequestMap towRequest={towRequest} showLiveLocation={true} height="100%" />
          </Box>
        </Box>
      )}
    </Fragment>
  );
};
