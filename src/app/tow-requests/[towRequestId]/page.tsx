'use client';

import { Box, Spinner, Text, VStack, useDisclosure } from '@chakra-ui/react';

import { MapPin } from 'lucide-react';
import { MobileGuard } from 'next-mobile-check';
import dynamic from 'next/dynamic';
import { useGetTowRequestById } from '@/app/_hooks/useGetTowRequestById';
import { useParams } from 'next/navigation';
import { useSelf } from '@/app/_hooks/useSelf';
import { useState } from 'react';
import { useTowRequestRedirect } from '@/app/_hooks/useTowRequestRedirect';

// Dynamic imports for better performance
const PageSEO = dynamic(() => import('../../_components/SEO/PageSEO').then((mod) => ({ default: mod.PageSEO })), {
  loading: () => null,
  ssr: true,
});

const TowRequest = dynamic(() => import('@/app/_components/Forms/TowVehicleForm'), {
  loading: () => (
    <Box minH="400px" display="flex" alignItems="center" justifyContent="center">
      <VStack gap={4}>
        <Spinner size="lg" color="blue.500" />
        <Text color="gray.600">Loading tow request form...</Text>
      </VStack>
    </Box>
  ),
  ssr: false,
});

const TowRequestNotFound = dynamic(
  () => import('@/app/_components/Shared/TowRequestNotFound').then((mod) => ({ default: mod.TowRequestNotFound })),
  {
    loading: () => (
      <Box minH="200px" display="flex" alignItems="center" justifyContent="center">
        <VStack gap={4}>
          <Spinner size="lg" color="blue.500" />
          <Text color="gray.600">Loading error page...</Text>
        </VStack>
      </Box>
    ),
    ssr: false,
  }
);

const DialogComponent = dynamic(() => import('@/components/Modal/DialogComponent'), {
  ssr: false,
});

const ButtonComponent = dynamic(() => import('@/components/Buttons/Button'), {
  ssr: false,
});

const EnhancedTowRequestMap = dynamic(() => import('@/app/_components/maps/EnhancedTowRequestMap'), {
  loading: () => (
    <Box minH="400px" display="flex" alignItems="center" justifyContent="center">
      <VStack gap={4}>
        <Spinner size="lg" color="blue.500" />
        <Text color="gray.600">Loading map...</Text>
      </VStack>
    </Box>
  ),
  ssr: false,
});

export default function Checklicense() {
  const { self } = useSelf();
  const id = useParams()['towRequestId'] as string;

  return (
    <>
      <PageSEO page="tow-requests" noIndex={true} />
      <Box p={{ md: 4, base: 2 }} className="font-sans">
        {self?.userType.includes('parking-spaces-provider') &&
        process.env.NEXT_PUBLIC_SERVER_TYPE === 'PRODUCTION' &&
        id === 'new' ? (
          <MobileGuard>
            <TowRequestWithRedirect />
          </MobileGuard>
        ) : (
          <TowRequestWithRedirect />
        )}
      </Box>
    </>
  );
}

// Wrapper component to handle redirect logic
function TowRequestWithRedirect() {
  const id = useParams()['towRequestId'] as string;
  const { self } = useSelf();
  const { towRequest, towRequestLoading, towRequestError, isAccessDenied, isNotFound, refetch } = useGetTowRequestById(
    id === 'new' ? undefined : id!
  );
  const { open: isLiveLocationOpen, onOpen: onLiveLocationOpen, onClose: onLiveLocationClose } = useDisclosure();
  const [isOpenVinStep, setIsOpenVinStep] = useState(false);

  // Check if user is a tow-requester or parking-spaces-provider
  const isTowRequester = self?.userType === 'tow-requester';
  const isParkingSpaceProvider = self?.userType?.includes('parking-spaces-provider');
  const isExistingRequest = id !== 'new' && towRequest;

  // Check if user is the creator of this tow request
  const selfId = self?.id || self?._id;
  const creatorId = (towRequest as any)?.requestCreatedBy;
  const isCreator = selfId && creatorId && selfId?.toString() === creatorId?.toString();

  // These users can track location and should see the live location step
  // Only if they created the request themselves
  const canTrackLocation =
    (isTowRequester || isParkingSpaceProvider || isTowRequester) &&
    isExistingRequest &&
    isCreator &&
    towRequest?.status !== 'COMPLETED' &&
    towRequest?.status !== 'CANCELLED';

  // Handle redirect for completed/cancelled requests - but NOT for tow-requesters and parking space providers who created the request
  // They should stay on the page and see the tow request details
  const shouldRedirect = !(isTowRequester || isParkingSpaceProvider || isTowRequester);

  // Only use redirect hook for users who should be redirected
  useTowRequestRedirect(shouldRedirect ? towRequest : null);

  // Show loading state
  if (towRequestLoading) {
    return (
      <VStack gap={4} align="center" py={20}>
        <Spinner size="xl" color="blue.500" />
        <Text color="gray.600">Loading tow request...</Text>
      </VStack>
    );
  }

  // Show not found error
  if (isNotFound) {
    return <TowRequestNotFound towRequestId={id} isAccessDenied={false} onRetry={refetch} isRetrying={towRequestLoading} />;
  }

  // Show access denied error - this applies to ALL users including tow-requesters and PSPs
  // who are trying to access a tow request they didn't create
  if (isAccessDenied) {
    return (
      <TowRequestNotFound
        towRequestId={id}
        isAccessDenied={isAccessDenied}
        onRetry={refetch}
        isRetrying={towRequestLoading}
      />
    );
  }

  // Show error state (other errors)
  if (towRequestError && !isNotFound && !isAccessDenied) {
    return <TowRequestNotFound towRequestId={id} isAccessDenied={false} onRetry={refetch} isRetrying={towRequestLoading} />;
  }

  // Show the tow request form with live location for tow-requesters and parking space providers
  return (
    <>
      {/* Live Location Map - Always visible for tow-requesters and parking space providers */}
      {canTrackLocation && (
        <Box mb={6}>
          <Text fontSize="lg" fontWeight="bold" mb={3} display="flex" alignItems="center" gap={2}>
            <MapPin size={20} />
            Live Location Tracking
          </Text>
          <Box borderRadius="lg" overflow="hidden" borderWidth="1px" borderColor="gray.200">
            <EnhancedTowRequestMap
              towRequest={towRequest}
              showLiveLocation={true}
              height="400px"
              setIsOpenVinStep={setIsOpenVinStep}
            />
          </Box>
        </Box>
      )}

      {/* Track Live Location Button - Opens full screen modal */}
      {canTrackLocation && (
        <Box mb={4}>
          <ButtonComponent onClick={onLiveLocationOpen} bg="blue.500" size="lg" w="100%" leftIcon={<MapPin size={20} />}>
            View Full Screen Map
          </ButtonComponent>
        </Box>
      )}
      {/* Tow Request Form */}

      {self?.userType === 'tow-requester' && towRequest?.requestCreatedBy ? null : <TowRequest />}

      {/* Full Screen Live Location Modal */}
      {canTrackLocation && (
        <DialogComponent
          isOpen={isLiveLocationOpen}
          onOpenChange={onLiveLocationClose}
          title="Track Live Location"
          size="full"
        >
          <Box minH="80vh">
            <EnhancedTowRequestMap
              towRequest={towRequest}
              showLiveLocation={true}
              height="80vh"
              setIsOpenVinStep={setIsOpenVinStep}
            />
          </Box>
        </DialogComponent>
      )}
    </>
  );
}
