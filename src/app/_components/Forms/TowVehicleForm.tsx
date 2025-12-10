'use client';

import {
  AdditionalInfoStep,
  ChargesStep,
  LicensePlateStep,
  LiveLocationStepForTowOperatorStep,
  PickupStep,
  RequesterStep,
  VehicleStep,
  towRequestSchema,
} from './TowVehicleForm.helper';
import {
  Alert,
  AlertDescription,
  AlertIndicator,
  AlertTitle,
  Box,
  Circle,
  Flex,
  HStack,
  IconButton,
  Spacer,
  Stack,
  Text,
  VStack,
  useBreakpointValue,
  useDisclosure
} from '@chakra-ui/react';
import { AlertTriangle, ArrowLeft, Car, Check, CreditCard, Info, MapPin, Receipt, User } from 'lucide-react';
import { FormProvider, useForm, useFormContext } from 'react-hook-form';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createTowRequest, queryTowRequests, updateTowRequest, validateReferer } from '@/app/_services/tow-requests.service';
import { omit, pick } from 'lodash';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter, useSearchParams } from 'next/navigation';

import { AssignTowToOperatorStep } from './steps/AssignTowToOperator';
import ButtonComponent from '@/components/Buttons/Button';
import { ChangeSubscriptionPlanModal } from '../Shared/ChangeSubscriptionPlanModal';
import DialogComponent from '@/components/Modal/DialogComponent';
import { IJurisdiction } from '@/app/_services/jurisdiction.service';
import { SubscriptionRequiredModal } from '../SubscriptionRequiredModal';
import { SyncLoader } from 'react-spinners';
import { TowRequestAccessDenied } from '../Shared/AccessDenied';
import { TowRequestDetails } from '../Shared/TowRequestDetails';
import { TowRequestLimitReachedModal } from '../Shared/TowRequestLimitReachedModal';
import { TowRequestStatusUpdater } from '../Shared/TowRequestStatusUpdater';
import { getActiveTiers } from '@/app/_services/tiers.service';
import { getCompanySubscription } from '@/app/_services/subscriptions.service';
import { routes } from '@/app/_routes/routes';
import { toaster } from '@/components/ui/toaster';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useGetTowRequestById } from '@/app/_hooks/useGetTowRequestById';
import { useGetUserById } from '@/app/_hooks/useGetUserById';
import { useLocation } from '@/app/_hooks/useLocation';
import { useQuery } from '@tanstack/react-query';
import { useRemainingTowRequests } from '@/app/_hooks/useRemainingTowRequests';
import { useSelf } from '@/app/_hooks/useSelf';
import { useSubscriptionStatus } from '@/app/_hooks/useSubscriptionStatus';
import { yupResolver } from '@hookform/resolvers/yup';

const Stepper: React.FC<any> = ({ steps, activeStep, setActiveStep, isStepCompleted, isButtonDisabled }) => {
  const maxVStackWidth = 100;
  const maxVStackHeight = 80;
  const isMobile = useBreakpointValue({ base: true, md: false });
  const containerRef = useRef<HTMLDivElement>(null);

  // Theme-aware colors
  const completedBg = useColorModeValue('green.500', 'green.400');
  const activeBg = useColorModeValue('blue.500', 'blue.400');
  const inactiveBg = useColorModeValue('gray.300', 'gray.600');
  const activeTextColor = useColorModeValue('blue.600', 'blue.300');
  const inactiveTextColor = useColorModeValue('gray.600', 'gray.400');
  const completedLineColor = useColorModeValue('green.500', 'green.400');
  const inactiveLineColor = useColorModeValue('gray.300', 'gray.600');

  // Scroll active step into view on mobile
  useEffect(() => {
    if (isMobile && containerRef.current) {
      const activeElem = containerRef.current.querySelector(`[data-step-index='${activeStep}']`);
      if (activeElem) {
        (activeElem as HTMLElement).scrollIntoView({ behavior: 'smooth', inline: 'center' });
      }
    }
  }, [activeStep, isMobile]);

  const visibleSteps = React.useMemo(() => {
    if (!isMobile) return steps;

    const prevStep = activeStep - 1 >= 0 ? activeStep - 1 : null;
    const nextStep = activeStep + 1 < steps.length ? activeStep + 1 : null;
    const nextNextStep = activeStep + 2 < steps.length ? activeStep + 2 : null;
    const prevPrevStep = activeStep - 2 >= 0 ? activeStep - 2 : null;

    const indicesSet = new Set<number>();

    if (prevStep !== null && nextStep !== null) {
      indicesSet.add(prevStep);
      indicesSet.add(activeStep);
      indicesSet.add(nextStep);
    } else if (prevStep === null) {
      // no previous, show current + 2 next
      if (activeStep !== null) indicesSet.add(activeStep);
      if (nextStep !== null) indicesSet.add(nextStep);
      if (nextNextStep !== null) indicesSet.add(nextNextStep);
    } else if (nextStep === null) {
      // no next, show 2 previous + current
      if (prevPrevStep !== null) indicesSet.add(prevPrevStep);
      if (prevStep !== null) indicesSet.add(prevStep);
      if (activeStep !== null) indicesSet.add(activeStep);
    }

    // convert set to array and map to steps
    return Array.from(indicesSet)
      .sort((a, b) => a - b) // maintain order
      .map((i) => steps[i]);
  }, [activeStep, steps, isMobile]);
  return (
    <HStack
      justify="space-between"
      mb={8}
      align="flex-start"
      w="100%"
      overflowX="auto"
      gap={4}
      ref={containerRef}
      css={{ scrollSnapType: 'x mandatory' }}
    >
      {visibleSteps.map((step: any, index: number) => {
        const actualIndex = steps.indexOf(step);
        const isActive = actualIndex === activeStep;
        const isCompleted = isStepCompleted(actualIndex);
        const Icon = step.icon;

        return (
          <HStack
            key={actualIndex}
            flex={1}
            align="center"
            gap={2}
            data-step-index={actualIndex}
            css={{ scrollSnapAlign: 'center' }}
          >
            <VStack width={`${maxVStackWidth}px`} minH={`${maxVStackHeight}px`} gap={2} align="center">
              <Circle
                size={{ md: '40px', base: '30px' }}
                bg={isCompleted ? completedBg : isActive ? activeBg : inactiveBg}
                color="white"
                cursor={isButtonDisabled(actualIndex) ? 'not-allowed' : 'pointer'}
                onClick={() => !isButtonDisabled(actualIndex) && setActiveStep(actualIndex)}
                transition="all 0.3s"
              >
                {isCompleted ? <Check size={isMobile ? 16 : 20} /> : <Icon size={isMobile ? 16 : 20} />}
              </Circle>
              <Text
                textAlign="center"
                fontSize={{ md: 'sm', base: 'xs' }}
                color={isActive ? activeTextColor : inactiveTextColor}
              >
                {step.title}
              </Text>
            </VStack>

            {!isMobile && actualIndex < steps.length - 1 && (
              <Box flex={1} h="4px" bg={isCompleted ? completedLineColor : inactiveLineColor} borderRadius="full" />
            )}
          </HStack>
        );
      })}
    </HStack>
  );
};

const TowRequestFormContent = React.memo(
  ({
    requestId,
    status,
    onSuccess,
    showStatus,
  }: {
    requestId: string;
    status?: string;
    onSuccess?: () => void;
    showStatus?: boolean | null | undefined;
  }) => {
    const { self } = useSelf();
    const id = useParams()['towRequestId'] as string;

    // Theme-aware colors
    const pageBg = useColorModeValue('gray.50', 'gray.900');
    const cardBg = useColorModeValue('white', 'gray.800');
    const primaryTextColor = useColorModeValue('gray.600', 'gray.300');
    const secondaryTextColor = useColorModeValue('gray.500', 'gray.400');
    const errorTextColor = useColorModeValue('red.600', 'red.400');
    const overlayBg = useColorModeValue('rgba(255, 255, 255, 0.6)', 'rgba(0, 0, 0, 0.6)');
    const submitButtonBg = useColorModeValue('orange.500', 'orange.400');
    const updateButtonBg = useColorModeValue('green.600', 'green.500');

    // Check if user can create new tow requests (only parking space entities) - BEFORE hooks

    const { towRequest, isAccessDenied, isNotFound, refetch } = useGetTowRequestById(id === 'new' ? undefined : id!);
    const {
      handleSubmit,
      formState: { isSubmitting, errors, isDirty },
      watch,
      setValue,
    } = useFormContext();
    const [isOpenVinStep, setIsOpenVinStep] = useState(false);

    // Location hook
    const {
      isSupported: isLocationSupported,
      permission: locationPermission,
      isLoading: isLocationLoading,
      error: locationError,
      location: currentLocation,

      requestPermission,
      validateLocation,
      showPermissionDialog,
    } = useLocation();

    const [activeStep, setActiveStep] = useState(
      requestId !== 'new' && (self?.userType === 'tow-company-manager' || self?.userType === 'tow-company-owner') ? 2 : 0
    );
    const [isLimitReachedModalOpen, setIsLimitReachedModalOpen] = useState(false);
    const [isSubscriptionRequiredModalOpen, setIsSubscriptionRequiredModalOpen] = useState(false);
    const router = useRouter();
    const queryClient = useQueryClient();
    const referer = useSearchParams().get('referer');

    // Get subscription status and details using the hook
    const {
      hasActiveSubscription,
      subscription: subscriptionDetails,
      isLoading: subscriptionLoading,
      needsSubscriptionCheck,
    } = useSubscriptionStatus();

    // Get remaining tow requests count (centralized logic)
    const remainingTowRequests = useRemainingTowRequests();

    // For subscription plan modal
    // For tow-requester, use referer as towCompanyId (referer is the tow company owner/manager ID)
    const companyIdForSubscription =
      self?.userType === 'tow-company-owner'
        ? self?.id || self?._id
        : self?.userType === 'tow-requester'
        ? referer
        : self?.towCompanyId;
    const { data: subscriptionForModal } = useQuery({
      queryKey: ['company-subscription', companyIdForSubscription],
      queryFn: () => getCompanySubscription(companyIdForSubscription!),
      enabled: !!companyIdForSubscription && needsSubscriptionCheck,
    });
    const { data: availableTiers } = useQuery({
      queryKey: ['active-tiers'],
      queryFn: () => getActiveTiers(),
    });
    const { open: isChangePlanModalOpen, onOpen: onChangePlanModalOpen, onClose: onChangePlanModalClose } = useDisclosure();

    // Auto-populate location when current location is available
    useEffect(() => {
      if (currentLocation && requestId === 'new') {
        const locationData = {
          address: currentLocation.address,
          city: currentLocation.city,
          state: currentLocation.state,
          zip: currentLocation.zip,
          lat: currentLocation.lat.toString(),
          lng: currentLocation.lng.toString(),
        };

        setValue('location', locationData);

        // Also set tow operator location if user is a tow operator
        if (self?.userType === 'tow-company-employee') {
          setValue('towOperatorLocation', locationData);
        }
      }
    }, [currentLocation, requestId, setValue, self?.userType]);

    // Handle location permission errors - this is now handled automatically by the hook
    // No need for this useEffect anymore

    // Auto-navigate to appropriate step for tow operators after accepting request or when in progress
    useEffect(() => {
      if (
        ((self?.userType === 'tow-company-employee' && self?.isTowOperator) ||
          self?.userType === 'tow-company-manager' ||
          self?.userType === 'tow-company-owner') &&
        (towRequest?.status === 'ACCEPTED' || towRequest?.status === 'IN_PROGRESS') &&
        requestId !== 'new'
      ) {
        if (towRequest?.isVehiclePickedUp && !towRequest?.vin) {
          // VIN not uploaded, show VIN step (step 1)
          setActiveStep(1);
        } else {
          // VIN uploaded, show step 3 (Live locations)
          setActiveStep(2);
        }
      }
    }, [self?.userType, self?.isTowOperator, towRequest?.status, towRequest?.vin, id]);
    console.log(errors, 'errors');
    const { mutateAsync: createUpdateTow, isPending } = useMutation({
      mutationFn: async (payload: any) => {
        // Validate location before submission
        // alert(JSON.stringify(payload.licensePlates?.[0]))
        if (requestId !== 'new') {
          return await updateTowRequest(
            requestId,
            pick(payload, [
              'destination',
              'charges',
              'jurisdiction',
              'driverBadgeNumber',
              'truckNumber',
              'eta', // ISO string
              'impoundDate',
              'inventoryDate',
              'vehicleSecuredDate',
              'accountNotes',
              'impoundNotes',
              'gateCode',

              'vin',
              'location',
              'vehicleYear',
              'vehicleMake',
              'vehicleModel',
              'vehicleColor',
              'vehicleType',
              'driveType',
            ])
          );
        }
        return await createTowRequest({ ...payload, ...(referer ? { referer } : {}) });
      },
      onSuccess: (d: any) => {
        if (isOpenVinStep) {
          return;
        }
        if (d?.towRequest?.id || d?.towRequest?._id || d?.id) {
          toaster.create({
            title: 'Success',
            description: `Tow request has been successfully ${requestId !== 'new' ? 'updated' : 'created'}`,
            type: 'success',
            duration: 10000,
          });
          queryClient.invalidateQueries({
            predicate: ({ queryKey }) =>
              queryKey[0] === 'all tow requests' || queryKey[1] === requestId || queryKey[0] === 'tow-request-ids',
          });
          if (requestId === 'new') {
            if (self?.userType === 'tow-company-employee' && self?.isTowOperator) {
              router.push(`${routes.towRequest.list}/${d?.towRequest?.id || d?.towRequest?._id}`);
            } else {
              router.push(`${routes.towRequest.list}?towRequestId=${d?.towRequest?.id || d?.towRequest?._id}`);
            }
          }
        }
      },
      onError: (error: any) => {
        // The backend sends errors in format: { code, message, error, multiLangMessage }
        // The call function throws Error with message, but we need to extract the error code
        // Try to parse the error message or check if error object has the code
        let errorCode: string | undefined;
        let errorMessage: string = error?.message || 'An error occurred';

        // Try to extract error code from various possible locations
        if (error?.error) {
          errorCode = error.error;
        } else if (error?.response?.data?.error) {
          errorCode = error.response.data.error;
          errorMessage = error.response.data.message || errorMessage;
        } else if (error?.message?.includes('NO_SUBSCRIPTION') || error?.message?.includes('LIMIT_REACHED')) {
          // Fallback: check if error code is in the message
          if (error.message.includes('NO_SUBSCRIPTION')) {
            errorCode = 'NO_SUBSCRIPTION';
          } else if (error.message.includes('LIMIT_REACHED')) {
            errorCode = 'LIMIT_REACHED';
          }
        }

        if (errorCode === 'NO_SUBSCRIPTION') {
          setIsSubscriptionRequiredModalOpen(true);
          return;
        }

        if (errorCode === 'LIMIT_REACHED') {
          setIsLimitReachedModalOpen(true);
          return;
        }

        // For other errors, show toast
        toaster.create({
          title: 'Error',
          description: errorMessage,
          type: 'error',
          duration: 10000,
        });
      },
    });

    // Check subscription limits before submitting (only for new requests)
    // Uses centralized logic from useRemainingTowRequests hook
    const checkSubscriptionLimits = async (): Promise<boolean> => {
      // Only check for new requests and users who need subscription
      if (requestId !== 'new' || !needsSubscriptionCheck) {
        return true; // Allow submission
      }

      // Check if user has active subscription
      if (!hasActiveSubscription || !subscriptionDetails || subscriptionDetails.status !== 'active') {
        setIsSubscriptionRequiredModalOpen(true);
        return false; // Block submission
      }

      // Use centralized hook data if available
      if (remainingTowRequests) {
        if (remainingTowRequests.isLimitReached) {
          setIsLimitReachedModalOpen(true);
          return false; // Block submission
        }
        // Limit not reached, allow submission
        return true;
      }

      // Fallback: If hook data is not available yet, fetch manually
      // This should rarely happen as the hook fetches on mount
      try {
        const allTowRequests = await queryTowRequests({ limit: 10000, page: 1 });
        const periodStart = subscriptionDetails.currentPeriodStart
          ? new Date(subscriptionDetails.currentPeriodStart)
          : subscriptionDetails.startDate
          ? new Date(subscriptionDetails.startDate)
          : new Date();

        const periodEnd = subscriptionDetails.currentPeriodEnd
          ? new Date(subscriptionDetails.currentPeriodEnd)
          : subscriptionDetails.endDate
          ? new Date(subscriptionDetails.endDate)
          : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

        const towRequestsInPeriod = (allTowRequests?.results || []).filter((req: any) => {
          const createdAt = new Date(req.createdAt);
          const isInPeriod = createdAt >= periodStart && createdAt <= periodEnd;

          // Filter by company ID - matching backend logic
          // For tow-requester, use referer as towCompanyId (referer is the tow company owner/manager ID)
          const matchesCompany =
            self?.userType === 'tow-company-owner'
              ? req.towCompanyId === self?.id || req.towCompanyId === self?._id
              : self?.userType?.includes('tow-company')
              ? req.towCompanyId === self?.towCompanyId
              : self?.userType === 'tow-requester'
              ? req.towCompanyId === referer
              : self?.userType?.includes('parking-spaces-provider')
              ? req.towCompanyId === self?.towCompanyId
              : true;

          return isInPeriod && matchesCompany;
        });

        const towRequestCount = towRequestsInPeriod.length;
        const tier = subscriptionDetails.tierId as any;
        const freeTowRequestsLimit = tier?.freeTowRequests || 0;

        // Check if limit is reached
        if (towRequestCount >= freeTowRequestsLimit) {
          setIsLimitReachedModalOpen(true);
          return false; // Block submission
        }

        // Limit not reached, allow submission
        return true;
      } catch (error) {
        console.error('Error checking tow request limit:', error);
        // On error, allow submission (backend will validate anyway)
        return true;
      }
    };

    const onSubmit = async (data: any) => {
      // Check subscription limits before submitting
      const canSubmit = await checkSubscriptionLimits();
      if (!canSubmit) {
        return; // Stop submission, modal is already shown
      }

      const payload =
        self?.userType.includes('parking-spaces-provider') || self?.userType === 'tow-requester'
          ? omit(data, ['destination', 'towOperatorLocation', 'charges'])
          : data;

      if (!payload?.destination?.lat) {
        delete payload.destination;
      }
      await createUpdateTow(payload);
    };

    const handleVINModalSubmit = async (data: any) => {
      await onSubmit(data);
      setIsOpenVinStep(false);
    };

    const steps =
      self?.userType.includes('parking-spaces-provider') || self?.userType === 'tow-requester' || requestId === 'new'
        ? self?.userType === 'tow-company-employee' && self?.isTowOperator && requestId === 'new'
          ? [
              { title: 'License', icon: Receipt },
              { title: 'Tow Type', icon: Info },
              { title: 'Destination', icon: MapPin },
            ]
          : [{ title: 'License', icon: Receipt }]
        : [
            { title: 'License', icon: Receipt },
            { title: 'VIN', icon: Car },
            {
              title:
                self?.userType === 'tow-company-employee'
                  ? 'Live locations'
                  : (self?.userType === 'tow-company-manager' || self?.userType === 'tow-company-owner') &&
                    !watch('destination')?.lat
                  ? 'Destination'
                  : 'Pickup',
              icon: MapPin,
            },
            { title: 'Requester', icon: User },
            { title: 'Additional Info', icon: Info },

            { title: 'Charges', icon: Receipt },
          ];

    const isButtonDisabled = useCallback(
      (activeStep: number) => {
        const location = watch('location');
        const isLocationValid = location && validateLocation(location);

        // Special handling for tow operator creating new request
        if (self?.userType === 'tow-company-employee' && self?.isTowOperator && requestId === 'new') {
          switch (activeStep) {
            case 0:
              return !watch('licensePlates')?.[0]?.plateText || !watch('towType');
            case 1:
              return !watch('towType');
            case 2:
              return !watch('destination.lat') || !watch('destination.lng');
            default:
              return false;
          }
        }

        switch (activeStep) {
          case 0:
            return !watch('licensePlates')?.[0]?.plateText || !watch('towType');
          case 1:
            return towRequest?.isVehiclePickedUp && !watch('vin');
          case 2:
            // For tow operators, step 2 is the live location step - always enabled
            if (self?.userType === 'tow-company-employee') {
              return false; // Live location step is always enabled for tow operators
            }
            // For new requests, require valid location
            if (requestId === 'new' && !isLocationValid) {
              return true;
            }
            return self?.userType.includes('parking-spaces-provider') || self?.userType === 'tow-requester'
              ? !watch('location.lng')
              : !watch('location.lat');
          case 3:
            return !watch('requesterPhoneNumber') || !watch('requesterName') || !watch('requesterEmail');
          case 4:
            return !watch('invoiceNumber');
          case 5:
            // Jurisdiction is not required if towType is 'Consent'
            return watch('towType') !== 'Consent' && !watch('jurisdiction');
        }
      },
      [activeStep, watch(), self, requestId, validateLocation]
    );

    const isStepCompleted = useCallback(
      (activeStep: number) => {
        const location = watch('location');
        const isLocationValid = location && validateLocation(location);

        // Special handling for tow operator creating new request
        if (
          (self?.userType === 'tow-company-employee' && self?.isTowOperator) ||
          ((self?.userType === 'tow-company-manager' || self?.userType === 'tow-company-owner') && requestId === 'new')
        ) {
          switch (activeStep) {
            case 0:
              return watch('licensePlates')?.[0]?.plateText && watch('towType');
            case 1:
              return watch('towType');
            case 2:
              return watch('destination.lat') && watch('destination.lng');
            default:
              return false;
          }
        }

        switch (activeStep) {
          case 0:
            return watch('licensePlates')?.[0]?.plateText && watch('towType');
          case 1:
            return towRequest?.isVehiclePickedUp && !watch('vin');
          case 2:
            // For tow operators, step 2 is the live location step - it's always accessible
            if (self?.userType === 'tow-company-employee') {
              return true; // Live location step is always accessible for tow operators
            }
            // For new requests, require valid location
            if (requestId === 'new' && !isLocationValid) {
              return false;
            }
            return watch('location.lng') && watch('destination.lat') && watch('towOperatorLocation.lng');
          case 3:
            return watch('requesterPhoneNumber') && watch('requesterName') && watch('requesterEmail');
          case 4:
            return watch('licensePlates')?.[0]?.plateText && watch('invoiceNumber');
          case 5:
            // Jurisdiction is not required if towType is 'Consent'
            return watch('towType') === 'Consent' || watch('jurisdiction');
        }
      },
      [activeStep, watch(), self, requestId, validateLocation]
    );

    // Handle access control errors - AFTER all hooks
    if (isAccessDenied) {
      // Special message for tow operators
      if (self?.userType === 'tow-company-employee' && self?.isTowOperator) {
        return (
          <Box minH="100vh" bg={pageBg} display="flex" alignItems="center" justifyContent="center" p={4}>
            <Box textAlign="center">
              <Text fontSize="2xl" fontWeight="bold" color={primaryTextColor} mb={4}>
                Tow Request Not Assigned to You
              </Text>
              <Text color={secondaryTextColor} mb={6}>
                This tow request is not assigned to you. You can only view tow requests that have been specifically assigned
                to you.
              </Text>
            </Box>
          </Box>
        );
      }
      return <TowRequestAccessDenied onRetry={refetch} />;
    }

    if (isNotFound) {
      return (
        <Box minH="100vh" bg={pageBg} display="flex" alignItems="center" justifyContent="center" p={4}>
          <Box textAlign="center">
            <Text fontSize="2xl" fontWeight="bold" color={primaryTextColor} mb={4}>
              Tow Request Not Found
            </Text>
            <Text color={secondaryTextColor} mb={6}>
              The tow request you're looking for doesn't exist or has been removed.
            </Text>
          </Box>
        </Box>
      );
    }

    return (
      <>
        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Subscription Limit Alert - Only show for new requests */}
          {requestId === 'new' && needsSubscriptionCheck && remainingTowRequests && (
            <Alert.Root
              status={remainingTowRequests.isLimitReached ? 'error' : remainingTowRequests.isNearLimit ? 'warning' : 'info'}
              borderRadius="md"
              mb={4}
              border="1px solid"
              borderColor={
                remainingTowRequests.isLimitReached
                  ? 'red.200'
                  : remainingTowRequests.isNearLimit
                  ? 'orange.200'
                  : 'blue.200'
              }
              // bg={
              //   remainingTowRequests.isLimitReached ? 'red.50' : remainingTowRequests.isNearLimit ? 'orange.50' : 'blue.50'
              // }
            >
              <AlertIndicator>
                {remainingTowRequests.isLimitReached ? (
                  <AlertTriangle size={20} color="#dc2626" />
                ) : (
                  <Info size={20} color={remainingTowRequests.isNearLimit ? '#ea580c' : '#2563eb'} />
                )}
              </AlertIndicator>
              <Box flex="1">
                <AlertTitle fontSize="md" fontWeight="bold" mb={1}>
                  {remainingTowRequests.isLimitReached
                    ? 'Tow Request Limit Reached'
                    : remainingTowRequests.isNearLimit
                    ? 'Approaching Tow Request Limit'
                    : 'Tow Request Usage'}
                </AlertTitle>
                <AlertDescription fontSize="sm">
                  {remainingTowRequests.isLimitReached ? (
                    <>
                      You've used all {remainingTowRequests.limit} tow requests in this billing period. Upgrade your plan or
                      wait for the next billing cycle.
                    </>
                  ) : (
                    <>
                      {remainingTowRequests.remaining} of {remainingTowRequests.limit} tow requests remaining this billing
                      period ({remainingTowRequests.used} used)
                    </>
                  )}
                </AlertDescription>
              </Box>

              {self?.userType === 'tow-company-owner' && (
                <>
                  <Spacer />
                  <HStack gap={2} ml={4}>
                    <ButtonComponent
                      size="sm"
                      variant="secondary"
                      onClick={onChangePlanModalOpen}
                      leftIcon={<CreditCard size={16} />}
                    >
                      {remainingTowRequests.isLimitReached ? 'Upgrade Plan' : 'Manage Subscription'}
                    </ButtonComponent>
                  </HStack>
                </>
              )}
            </Alert.Root>
          )}

          <Stepper {...{ steps, activeStep, setActiveStep, isStepCompleted, isButtonDisabled }} />

          {/* Location Status Indicator */}
          {requestId === 'new' && (isLocationLoading || locationPermission === 'denied') && (
            <Box
              p={4}
              bg={locationPermission === 'granted' ? 'green.50' : locationPermission === 'denied' ? 'red.50' : 'yellow.50'}
              border="1px solid"
              borderColor={
                locationPermission === 'granted' ? 'green.200' : locationPermission === 'denied' ? 'red.200' : 'yellow.200'
              }
              borderRadius="md"
            >
              <HStack>
                <MapPin
                  size={16}
                  color={
                    locationPermission === 'granted' ? '#16a34a' : locationPermission === 'denied' ? '#dc2626' : '#ca8a04'
                  }
                />
                <Text fontSize="sm" fontWeight="medium">
                  {isLocationLoading
                    ? 'Getting your location...'
                    : locationPermission === 'granted'
                    ? 'Location access granted ✓'
                    : locationPermission === 'denied'
                    ? 'Location access denied - Please enable location access'
                    : 'Requesting location access...'}
                </Text>
                {locationPermission === 'denied' && (
                  <ButtonComponent size="sm" variant="secondary" onClick={requestPermission} isLoading={isLocationLoading}>
                    Try Again
                  </ButtonComponent>
                )}
              </HStack>
              {locationError && (
                <Text fontSize="xs" color={errorTextColor} mt={1}>
                  {locationError}
                </Text>
              )}
            </Box>
          )}

          <VStack gap={8} align="stretch">
            {/* {isPending ? (
            <Center
              pos={'absolute'}
              top={0}
              left={0}
              right={0}
              bottom={0}
              zIndex={9999}
              bg={overlayBg}
              pointerEvents={'none'}
            >
              <CircleLoader />
            </Center>
          ) : null} */}
            {self?.userType.includes('parking-spaces-provider') ||
            self?.userType === 'tow-requester' ||
            requestId === 'new' ? null : (
              <VStack gap={4} mt={10} align="stretch">
                {/* Mobile: Stack buttons vertically on small screens */}
                <HStack
                  justify="space-between"
                  gap={{ base: 2, md: 4 }}
                  flexWrap="wrap"
                  direction={{ base: 'column', md: 'row' }}
                  w="100%"
                >
                  {/* Previous Button */}
                  <ButtonComponent
                    onClick={() => setActiveStep((s) => Math.max(0, s - 1))}
                    disabled={activeStep === 0}
                    size={{ base: 'md', md: 'md' }}
                    fontSize={{ base: 'sm', sm: 'md' }}
                  >
                    ← Previous
                  </ButtonComponent>

                  {/* Next Button */}
                  {activeStep < steps.length - 1 && (
                    <ButtonComponent
                      disabled={isButtonDisabled(activeStep)}
                      onClick={() => setActiveStep((s) => s + 1)}
                      size={{ base: 'md', md: 'md' }}
                      fontSize={{ base: 'sm', sm: 'md' }}
                    >
                      Next →
                    </ButtonComponent>
                  )}
                </HStack>
                {showStatus || (id !== 'new' && isDirty && activeStep < steps.length - 1) ? (
                  <HStack
                    w={'100%'}
                    gap={{ base: 3, md: 4 }}
                    flexWrap="wrap"
                    justify="center"
                    direction={{ base: 'column', sm: 'row' }}
                  >
                    {showStatus ? (
                      <Box w={'100%'}>
                        <TowRequestStatusUpdater
                          vin={towRequest?.vin || ''}
                          towRequestId={towRequest?.id || towRequest?._id || ''}
                          currentStatus={towRequest?.status as any} // ASSIGNED | ACCEPTED | IN_PROGRESS | ...
                          assigneeId={towRequest?.assignedTo} // optional guard
                          currentUserId={self?.id} // optional guard
                          onClose={() => {}}
                          onSubmitJurisdiction={handleVINModalSubmit}
                          destination={towRequest?.destination}
                          isVehiclePickedUp={towRequest?.isVehiclePickedUp}
                          jurisdiction={towRequest?.jurisdiction as IJurisdiction | undefined}
                          towType={towRequest?.towType}
                        />
                      </Box>
                    ) : null}

                    {/* Update Button - Show when form is dirty and not on last step */}
                    {id !== 'new' && isDirty && activeStep < steps.length - 1 && (
                      <ButtonComponent
                        bg={submitButtonBg}
                        type="submit"
                        isLoading={isPending}
                        size="md"
                        _hover={{ bg: 'orange.600' }}
                        flex={{ base: '1', md: '0 0 auto' }}
                        minW={{ base: 'full', md: 'auto' }}
                      >
                        💾 Save Changes
                      </ButtonComponent>
                    )}
                  </HStack>
                ) : (
                  <></>
                )}
              </VStack>
            )}
            <Box>
              {isOpenVinStep && (
                <DialogComponent title="Vehicle Step" isOpen={isOpenVinStep} onOpenChange={() => setIsOpenVinStep(false)}>
                  <VehicleStep isInModal={true} onSubmit={handleVINModalSubmit} />
                </DialogComponent>
              )}

              {self?.userType.includes('parking-spaces-provider') ||
              self?.userType === 'tow-requester' ||
              requestId === 'new' ? (
                <Stack gap={6}>
                  <LicensePlateStep />

                  {/* Tow Type Step for Tow Operators */}
                  {self?.userType === 'tow-company-employee' &&
                    self?.isTowOperator &&
                    requestId === 'new' &&
                    activeStep === 1 && <AdditionalInfoStep />}

                  {/* Destination Step for Tow Operators */}
                  {self?.userType === 'tow-company-employee' &&
                    self?.isTowOperator &&
                    requestId === 'new' &&
                    activeStep === 2 && <PickupStep />}

                  <ButtonComponent
                    variant="secondary"
                    type="submit"
                    disabled={
                      // self?.userType.includes('parking-spaces-provider')
                      !watch('licensePlates')?.[0]?.plateText || !watch('towType')
                      // : self?.userType === 'tow-company-employee' && self?.isTowOperator && requestId === 'new'
                      // ? !watch('licensePlates')?.[0]?.plateText || !watch('towType')
                      // : false
                    }
                    isLoading={isPending}
                  >
                    Submit Tow Request
                  </ButtonComponent>
                </Stack>
              ) : (
                <>
                  {activeStep === 0 && <LicensePlateStep />}
                  {activeStep === 1 && <VehicleStep onSubmit={onSubmit} />}
                  {activeStep === 2 ? (
                    (self?.userType === 'tow-company-manager' || self?.userType === 'tow-company-owner') &&
                    !towRequest?.assignedTo &&
                    towRequest?.status === 'PENDING_ASSIGNMENT' ? (
                      <Box>
                        <AssignTowToOperatorStep />
                        <LiveLocationStepForTowOperatorStep setIsOpenVinStep={setIsOpenVinStep} />
                      </Box>
                    ) : self?.userType !== 'tow-company-employee' &&
                      towRequest?.assignedTo?.toString() !== self?.id?.toString() ? (
                      <LiveLocationStepForTowOperatorStep setIsOpenVinStep={setIsOpenVinStep} />
                    ) : towRequest?.destination?.lat && towRequest?.destination?.lng ? (
                      <LiveLocationStepForTowOperatorStep setIsOpenVinStep={setIsOpenVinStep} />
                    ) : (
                      <PickupStep
                        onDestinationRequired={() => {
                          // This will be handled by the PickupStep component itself
                        }}
                      />
                    )
                  ) : null}
                  {activeStep === 3 && <RequesterStep />}
                  {activeStep === 4 && <AdditionalInfoStep />}
                  {activeStep === 5 && (
                    <Stack gap={6}>
                      <ChargesStep />
                    </Stack>
                  )}
                </>
              )}
            </Box>
          </VStack>
        </form>

        {/* Modals */}
        <TowRequestLimitReachedModal isOpen={isLimitReachedModalOpen} onClose={() => setIsLimitReachedModalOpen(false)} />
        {isSubscriptionRequiredModalOpen && <SubscriptionRequiredModal />}
        {subscriptionForModal && (
          <ChangeSubscriptionPlanModal
            isOpen={isChangePlanModalOpen}
            onClose={onChangePlanModalClose}
            currentSubscription={subscriptionForModal}
            availableTiers={availableTiers ?? undefined}
            tiersLoading={false}
            subscriptionId={subscriptionForModal?.id!}
            companyId={companyIdForSubscription!}
          />
        )}
      </>
    );
  }
);

export default function TowRequest() {
  const { self, selfLoading } = useSelf();
  const { hasActiveSubscription, needsSubscriptionCheck, isLoading } = useSubscriptionStatus();
  const { push } = useRouter();
  const userId = useSearchParams().get('userId');
  const towRequestId = useParams()['towRequestId'] as string;
  const { userLoading, user } = useGetUserById(userId as string);
  const isMobile = useBreakpointValue({ base: true, md: false });

  // Check if user can create new tow requests (only parking space entities) - BEFORE hooks
  // Redirect to subscription page if user needs subscription but doesn't have one
  useEffect(() => {
    if (!selfLoading && needsSubscriptionCheck && !hasActiveSubscription && !isLoading) {
      push('/checkout/subscription/required');
    }
  }, [self, selfLoading, hasActiveSubscription, push, needsSubscriptionCheck, isLoading]);

  const methods = useForm({
    resolver: yupResolver(towRequestSchema),
    defaultValues: {
      licensePlates: [{ plateText: '', croppedImage: '', completeImage: '' }],
      ...(self?.userType.includes('parking-spaces-provider') ||
      self?.userType === 'tow-requester' ||
      self?.isTowOperator ||
      self?.userType === 'tow-company-manager' ||
      self?.userType === 'tow-company-owner'
        ? {
            requesterPhoneNumber:
              self?.userType.includes('parking-spaces-provider') || self?.userType === 'tow-requester'
                ? self?.phoneNumber
                : '',
            requesterName:
              self?.userType.includes('parking-spaces-provider') || self?.userType === 'tow-requester' ? self?.fullName : '',
            requesterEmail:
              self?.userType.includes('parking-spaces-provider') || self?.userType === 'tow-requester' ? self?.email : '',
          }
        : {
            requesterPhoneNumber: '',
            requesterName: '',
            requesterEmail: '',
          }),
      vehicleYear: '',
      vehicleMake: '',
      vehicleModel: '',
      vehicleColor: '',
      vehicleType: '',
      driveType: '',
      vin: '',
      odometer: '',
      stockNumber: '',
      hasKeys: false,
      keysLocation: '',
      location: { address: '', city: '', state: '', zip: '', lat: '', lng: '' },
      destination: { address: '', city: '', state: '', zip: '', lat: '', lng: '', distance: '' },
      towOperatorLocation: { address: '', city: '', state: '', zip: '', lat: '', lng: '', distance: '' },
      towType: 'Consent',
      invoiceNumber: '',
      jurisdiction: '',
      driverBadgeNumber: '',
      truckNumber: '',
      eta: '',
      impoundDate: '',
      inventoryDate: '',
      vehicleSecuredDate: '',
      accountNotes: '',
      impoundNotes: '',
      gateCode: '',
      charges: {
        unloadedEnrouteMileage: { quantity: 0, price: 0 },
        loadedHookedMileage: { quantity: 0, price: 0 },
        impoundFee: { quantity: 1, price: 0 },
        privatePropertyTowFee: { quantity: 1, price: 0 },
        notificationFee: { quantity: 1, price: 0 },
        dailyImpoundRate: { quantity: 1, price: 0 },
        consentTowFee: 0, // For consent-based tows only
        subTotal: 0,
      },
    },
  });

  const requestId = useParams()['towRequestId'] as string;
  const { towRequest } = useGetTowRequestById(requestId === 'new' ? undefined : requestId!);

  useEffect(() => {
    if (
      (towRequest?.id || towRequest?._id) &&
      String(towRequest?.licensePlates?.[0]?.plateText) !== String(methods.watch('licensePlates')?.[0]?.plateText)
    ) {
      const values = omit(towRequest, ['id', 'createdAt']);
      methods.reset(values as any, {});
    }
  }, [towRequest, methods]);

  useEffect(() => {
    if (requestId === 'new' && self?.id) {
      if (
        self?.userType.includes('parking-spaces-provider') ||
        self?.userType === 'tow-requester' ||
        self?.isTowOperator ||
        self?.userType === 'tow-company-manager' ||
        self?.userType === 'tow-company-owner'
      ) {
        methods.setValue('requesterPhoneNumber', self?.phoneNumber!);
        methods.setValue('requesterName', self?.fullName!);
        methods.setValue('requesterEmail', self?.email!);
      } else {
        methods.setValue('requesterPhoneNumber', '');
        methods.setValue('requesterName', '');
        methods.setValue('requesterEmail', '');
      }
    }
  }, [self, requestId]);

  // Theme-aware colors for main wrapper
  const pageBg = useColorModeValue('gray.50', 'gray.900');
  const cardBg = useColorModeValue('white', 'gray.800');
  const primaryTextColor = useColorModeValue('gray.600', 'gray.300');
  const secondaryTextColor = useColorModeValue('gray.500', 'gray.400');
  const errorTextColor = useColorModeValue('red.600', 'red.400');

  // Check if user can create new tow requests
  const canCreateTowRequest = [
    'parking-spaces-provider-employee',
    'parking-spaces-provider-manager',
    'parking-spaces-provider-owner',
    'tow-company-employee',
    'tow-company-manager',
    'tow-company-owner',
  ].includes(self?.userType || '');

  // Tow-requester can only create requests via one-time link (when referer is present)
  const searchParams = useSearchParams();
  const refererId = searchParams.get('referer');
  const isTowRequester = self?.userType === 'tow-requester';

  // Validate referer using backend API (more secure than frontend-only validation)
  const {
    data: refererValidation,
    isLoading: refererLoading,
    error: refererError,
  } = useQuery({
    queryKey: ['validate-referer', refererId],
    queryFn: () => validateReferer(refererId!),
    enabled: isTowRequester && !!refererId,
    retry: false,
  });

  // Validate referer is a legitimate tow company owner or manager
  const isValidReferer = refererValidation?.isValid === true;

  // Check if referer validation is complete (loading finished and we have a result)
  const refererValidationComplete = !refererLoading && (refererValidation !== undefined || refererError !== undefined);

  const isTowRequesterWithLink = isTowRequester && refererId && isValidReferer;
  const isTowRequesterWithoutLink = isTowRequester && !refererId;
  const isTowRequesterWithInvalidReferer = isTowRequester && refererId && refererValidationComplete && !isValidReferer;

  // Show loading state while validating referer
  if (towRequestId === 'new' && isTowRequester && refererId && refererLoading) {
    return (
      <Box minH="100vh" bg={pageBg} display="flex" alignItems="center" justifyContent="center" p={4}>
        <VStack gap={4}>
          <SyncLoader color="blue" />
          <Text color={secondaryTextColor}>Validating invitation link...</Text>
        </VStack>
      </Box>
    );
  }

  // Invalid referer - not a tow company owner/manager or error fetching referer
  if (towRequestId === 'new' && isTowRequesterWithInvalidReferer) {
    const borderColorValue = useColorModeValue('gray.200', 'gray.600');
    const errorMessage = refererError
      ? 'The referer could not be found or verified.'
      : 'The invitation link you used is invalid. The referer must be a legitimate tow company owner or manager.';

    return (
      <Box minH="100vh" bg={pageBg} display="flex" alignItems="center" justifyContent="center" p={4}>
        <VStack gap={6} maxW="600px" mx="auto">
          <Box textAlign="center">
            <Text fontSize="2xl" fontWeight="bold" color={errorTextColor} mb={4}>
              Invalid Invitation Link
            </Text>
            <Alert.Root status="error" mb={4}>
              <Alert.Indicator>
                <AlertIndicator />
              </Alert.Indicator>
              <Alert.Content>
                <Alert.Title>Invalid Referer</Alert.Title>
                <Alert.Description>{errorMessage}</Alert.Description>
              </Alert.Content>
            </Alert.Root>
            <Box p={4} bg={cardBg} borderRadius="md" borderWidth="1px" borderColor={borderColorValue}>
              <Text fontSize="md" fontWeight="medium" color={primaryTextColor} mb={2}>
                Need to create a tow request?
              </Text>
              <Text fontSize="sm" color={secondaryTextColor} mb={4}>
                Please contact the tow company that invited you to send you a new, valid invitation link. You will receive a
                link via email or SMS that will allow you to create tow requests.
              </Text>
              <Text fontSize="xs" color={secondaryTextColor} fontStyle="italic">
                If you have received an invitation link, please ensure you are using the correct link provided by the tow
                company.
              </Text>
            </Box>
          </Box>
        </VStack>
      </Box>
    );
  }

  // No referer provided
  if (towRequestId === 'new' && isTowRequesterWithoutLink) {
    const borderColorValue = useColorModeValue('gray.200', 'gray.600');
    return (
      <Box minH="100vh" bg={pageBg} display="flex" alignItems="center" justifyContent="center" p={4}>
        <VStack gap={6} maxW="600px" mx="auto">
          <Box textAlign="center">
            <Text fontSize="2xl" fontWeight="bold" color={errorTextColor} mb={4}>
              Access Restricted
            </Text>
            <Alert.Root status="warning" mb={4}>
              <Alert.Indicator>
                <AlertIndicator />
              </Alert.Indicator>
              <Alert.Content>
                <Alert.Title>Invitation Link Required</Alert.Title>
                <Alert.Description>
                  You can only create tow requests through an invitation link sent by a tow company.
                </Alert.Description>
              </Alert.Content>
            </Alert.Root>
            <Box p={4} bg={cardBg} borderRadius="md" borderWidth="1px" borderColor={borderColorValue}>
              <Text fontSize="md" fontWeight="medium" color={primaryTextColor} mb={2}>
                Need to create a tow request?
              </Text>
              <Text fontSize="sm" color={secondaryTextColor} mb={4}>
                Please contact the tow company that invited you to send you a new invitation link. You will receive a link
                via email or SMS that will allow you to create tow requests.
              </Text>
              <Text fontSize="xs" color={secondaryTextColor} fontStyle="italic">
                If you have received an invitation link, please use that link to access the tow request creation page.
              </Text>
            </Box>
          </Box>
        </VStack>
      </Box>
    );
  }

  if (towRequestId === 'new' && !canCreateTowRequest && !isTowRequesterWithLink) {
    return (
      <Box minH="100vh" bg={pageBg} display="flex" alignItems="center" justifyContent="center" p={4}>
        <Box textAlign="center">
          <Text fontSize="2xl" fontWeight="bold" color={primaryTextColor} mb={4}>
            Access Restricted
          </Text>
          <Text color={secondaryTextColor} mb={6}>
            Only parking space providers and tow operators can create new tow requests.
          </Text>
        </Box>
      </Box>
    );
  }
  const showStatus =
    (self?.userType.includes('tow-company') &&
      towRequest &&
      (towRequest.id || towRequest._id) !== undefined &&
      towRequest.status !== 'PENDING_PSP_APPROVAL') ||
    ((self?.userType === 'parking-spaces-provider-owner' || self?.userType === 'parking-spaces-provider-manager') &&
      towRequest &&
      (towRequest.id || towRequest._id) !== undefined &&
      towRequest.status === 'PENDING_PSP_APPROVAL') ||
    (self?.userType === 'tow-company-employee' &&
      towRequest?.assignedTo === self?.id &&
      towRequest &&
      (towRequest.id || towRequest._id)) ||
    (self?.userType === 'tow-requester' && towRequest && (towRequest.id || towRequest._id) !== undefined);
  return (
    <Box p={{ md: 8, base: 2 }} mx="auto" bg={cardBg} rounded="xl" shadow="lg" borderWidth="1px">
      {selfLoading ? (
        <SyncLoader />
      ) : (
        <Box>
          <Flex align="center" mb={6}>
            {isMobile && requestId !== 'new' && (
              <IconButton aria-label="Go back" variant="ghost" mr={3} onClick={() => push('/tow-requests')} size="sm">
                <ArrowLeft size={20} />
              </IconButton>
            )}
            <Text as="h1" fontSize="3xl" fontWeight="bold" textAlign="center" flex="1">
              {requestId === 'new' ? 'New' : 'Update'} Tow Request
            </Text>
          </Flex>
          <FormProvider {...methods}>
            {towRequest?.status === 'CANCELLED' ||
            (!self?.userType?.includes('parking-spaces-provider') && towRequest?.status === 'PENDING_PSP_APPROVAL') ? (
              <Box>
                <TowRequestDetails
                  onClose={() => {
                    push('/tow-requests');
                  }}
                  defaultOpen={true}
                  extraButton={false}
                  towRequest={towRequest}
                />
              </Box>
            ) : (
              <TowRequestFormContent
                requestId={requestId}
                status={towRequest?.status}
                onSuccess={() => {}}
                showStatus={showStatus as boolean | null | undefined}
              />
            )}
          </FormProvider>
        </Box>
      )}
    </Box>
  );
}
