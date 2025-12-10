'use client';

import { Box, HStack, Stack, Text } from '@chakra-ui/react';
import React, { useMemo, useState } from 'react';
import { VSF, vsfService } from '@/app/_services/vsf.service';

import ButtonComponent from '@/components/Buttons/Button';
import { ClickableMap } from '../../maps/ClickableMap';
import DialogComponent from '@/components/Modal/DialogComponent';
import EnhancedTowRequestMap from '../../maps/EnhancedTowRequestMap';
import { FormSection } from './shared/FormSection';
import InputComponentControlled from '@/components/Inputs/CustomInputFieldControlled';
import { MapPin } from 'lucide-react';
import TowRequestLocationSummary from '../../Shared/TowRequestLocationSummary';
import { VSFMapComponent } from '../../Shared/VSFMapComponent';
import { pick } from 'lodash';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useFormContext } from 'react-hook-form';
import { useGetTowRequestById } from '@/app/_hooks/useGetTowRequestById';
import { useParams } from 'next/navigation';
import { useSelf } from '@/app/_hooks/useSelf';

interface PickupStepProps {
  onDestinationRequired?: () => void;
}

export const PickupStep = React.memo(({ onDestinationRequired }: PickupStepProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [time, setTime] = useState(() => Date.now());
  const [selectedVSF, setSelectedVSF] = useState<VSF | null>(null);
  const [vsfs, setVSFs] = useState<VSF[]>([]);
  const [isLoadingVSFs, setIsLoadingVSFs] = useState(false);
  const [showVSFMap, setShowVSFMap] = useState(false);

  const onClose = (locations?: { pickup?: google.maps.LatLngLiteral | null; destination?: google.maps.LatLngLiteral | null }) => {
    // Ensure destination is updated in form when map closes
    // The address resolution happens via ClickLocationModule, but we ensure lat/lng are set
    if (locations?.destination) {
      const dest = locations.destination;
      if (dest.lat && dest.lng) {
        setValue('destination.lat', dest.lat.toString(), { shouldDirty: true });
        setValue('destination.lng', dest.lng.toString(), { shouldDirty: true });
      }
    }
    setIsOpen(false);
  };
  const { watch, setValue } = useFormContext();

  const id = useParams()['towRequestId'] as string;
  const { towRequest } = useGetTowRequestById(id === 'new' ? undefined : id!);
  const defaultPickup = useMemo(() => {
    const location = pick(watch('location'), 'lat', 'lng');
    return location ? { lat: Number(location?.lat), lng: Number(location?.lng) } : null;
  }, [watch('location')]);

  const defaultTowOperatorLocation = useMemo(() => {
    const towOperatorLocation = pick(watch('towOperatorLocation'), 'lat', 'lng');
    return towOperatorLocation ? { lat: Number(towOperatorLocation?.lat), lng: Number(towOperatorLocation?.lng) } : null;
  }, [watch('towOperatorLocation')]);

  const { self } = useSelf();

  // Theme colors
  const loadingTextColor = useColorModeValue('gray.600', 'gray.400');
  const warningBg = useColorModeValue('yellow.50', 'yellow.900');
  const warningBorder = useColorModeValue('yellow.200', 'yellow.700');
  const warningText = useColorModeValue('yellow.800', 'yellow.200');
  const locationBg = useColorModeValue('white', 'gray.700');
  const locationBorder = useColorModeValue('gray.200', 'gray.600');
  const locationText = useColorModeValue('gray.800', 'gray.100');
  const selectedVSFBg = useColorModeValue('green.50', 'green.900');
  const selectedVSFBorder = useColorModeValue('green.200', 'green.700');
  const selectedVSFText = useColorModeValue('green.800', 'green.200');
  const selectedVSFSubText = useColorModeValue('green.600', 'green.300');

  const showDestinationButton = useMemo(() => {
    return (self?.userType.includes('tow-company') || self?.isTowOperator) && !watch('destination')?.lat;
  }, [self?.userType, self?.isTowOperator, watch('destination')?.lat]);

  // Get tow type and location for VSF selection
  const towType = watch('towType');

  // Fetch closest VSFs when VSF map modal is opened
  const fetchVSFs = async () => {
    setIsLoadingVSFs(true);
    try {
      // Get pickup location from form
      const pickupLocation = watch('location');

      if (!pickupLocation?.lat || !pickupLocation?.lng) {
        console.error('Pickup location not available');
        setVSFs([]);
        return;
      }

      const response = await vsfService.getClosestVSFs({
        lat: Number(pickupLocation.lat),
        lng: Number(pickupLocation.lng),
        limit: 10, // Get 10 closest VSFs
        carrierType: 'vsf',
      });

      if (response) {
        setVSFs(response);
      }
    } catch (error) {
      console.error('Failed to fetch closest VSFs:', error);
      setVSFs([]);
    } finally {
      setIsLoadingVSFs(false);
    }
  };

  // Handle VSF selection
  const handleVSFSelect = (vsf: VSF | null) => {
    setSelectedVSF(vsf);
    if (vsf) {
      // Populate destination fields with VSF data
      setValue('destination.lat', vsf.lat?.toString() || '', { shouldDirty: true });
      setValue('destination.lng', vsf.lng?.toString() || '', { shouldDirty: true });
      setValue('destination.address', vsf.physicalAddress || '', { shouldDirty: true });
      setValue('destination.city', vsf.city || '', { shouldDirty: true });
      setValue('destination.state', vsf.state || '', { shouldDirty: true });
      setValue('destination.zip', vsf.zipcode || '', { shouldDirty: true });
    } else {
      // Clear destination fields
      setValue('destination.lat', '', { shouldDirty: true });
      setValue('destination.lng', '', { shouldDirty: true });
      setValue('destination.address', '', { shouldDirty: true });
      setValue('destination.city', '', { shouldDirty: true });
      setValue('destination.state', '', { shouldDirty: true });
      setValue('destination.zip', '', { shouldDirty: true });
    }
  };

  return (
    <>
      {isOpen && (
        <ClickableMap
          isOpen={isOpen}
          setTime={setTime}
          onClose={onClose}
          defaultTowOperatorLocation={defaultTowOperatorLocation}
          defaultPickup={defaultPickup}
          onlyPickup={self?.userType === 'parking-spaces-provider-owner'}
        />
      )}

      {/* VSF Map Modal for PPI tow types */}
      {showVSFMap && (
        <DialogComponent
          isOpen={showVSFMap}
          onOpenChange={() => setShowVSFMap(!showVSFMap)}
          size="xl"
          title="Select VSF Facility"
        >
          <Box>
            {isLoadingVSFs ? (
              <Box p={8} textAlign="center">
                <Text color={loadingTextColor}>Finding closest VSF facilities...</Text>
              </Box>
            ) : vsfs.length > 0 ? (
              <VSFMapComponent
                vsfs={vsfs}
                defaultTowOperatorLocation={defaultTowOperatorLocation}
                defaultPickup={defaultPickup}
                selectedVsf={selectedVSF}
                onVsfSelect={(vsf) => {
                  handleVSFSelect(vsf);
                  if (vsf) {
                    setShowVSFMap(false); // Close modal when VSF is confirmed
                  }
                }}
                height="60vh"
                showSelection={true}
                title="Select Closest VSF Facility"
              />
            ) : (
              <Box p={4} bg={warningBg} rounded="md" border="1px solid" borderColor={warningBorder}>
                <Text color={warningText} fontSize="sm">
                  No VSF facilities with valid coordinates found. Please contact support.
                </Text>
              </Box>
            )}
          </Box>
        </DialogComponent>
      )}

      <FormSection
        title={
          self?.userType === 'parking-spaces-provider-owner'
            ? 'Pickup'
            : defaultPickup
            ? 'Destination'
            : 'Pickup & Destination'
        }
        icon={MapPin}
      >
        <HStack
          flexDir={{ md: 'row', base: 'column' }}
          justifyContent={id === 'new' ? ' flex-end' : 'space-between'}
          alignItems={'flex-end'}
          gap={{ md: 8, base: 2 }}
        >
          {showDestinationButton && (
            <ButtonComponent
              variant="secondary"
              width={{ md: '300px', base: '100%' }}
              key={`select-pickup-button-${time}`}
              onClick={async () => {
                if (towType === 'PPI') {
                  setShowVSFMap(true);
                  await fetchVSFs();
                } else {
                  setIsOpen(true);
                }
              }}
            >
              {'Select Destination'}
            </ButtonComponent>
          )}
        </HStack>

        {/* Enhanced Location Summary and Map */}
        {id !== 'new' && towRequest ? (
          <>
            {/* Descriptive UI for managers and requesters */}
            <Box mt={4}>
              <TowRequestLocationSummary
                towRequest={towRequest}
                // onEditAssignment={() => setIsOpenTowOperatorView(true)}
                onEditDestination={() => setIsOpen(true)}
                onEditPickup={() => setIsOpen(true)}
                showEditButtons={self?.userType === 'tow-company-manager' || self?.userType === 'tow-company-owner'}
                userType={self?.userType}
              />
            </Box>

            {/* Enhanced Map View */}
            <Box mt={4}>
              <Text fontSize="lg" fontWeight="medium" mb={2}>
                Location Overview
              </Text>
              <EnhancedTowRequestMap towRequest={towRequest} showLiveLocation={true} height="500px" />
            </Box>
          </>
        ) : (
          /* Fallback to original form fields for new requests */
          <>
            {/* Tow operator location */}
            {self?.userType === 'tow-company-manager' && id !== 'new' ? (
              <Box
                key={`tow-operator-location-${time}`}
                mt={4}
                p={4}
                borderRadius="lg"
                borderWidth="1px"
                bg={locationBg}
                borderColor={locationBorder}
                shadow="sm"
              >
                <Text fontSize="lg" fontWeight="medium" color={locationText} mb={4}>
                  Tow Operator Location
                </Text>
                <Stack flexDir={{ md: 'row', base: 'column' }}>
                  <InputComponentControlled
                    key={`tow-operator-lat-${time}`}
                    placeholder="Auto fetched from the tow operator location"
                    readOnly
                    name="towOperatorLocation.lat"
                    label="Latitude"
                  />
                  <InputComponentControlled
                    key={`tow-operator-lng-${time}`}
                    placeholder="Auto fetched from the tow operator location"
                    readOnly
                    name="towOperatorLocation.lng"
                    label="Longitude"
                  />
                </Stack>
                <Stack flexDir={{ md: 'row', base: 'column' }}>
                  <InputComponentControlled
                    key={`tow-operator-address-${time}`}
                    placeholder="Auto fetched from the tow operator location"
                    name="towOperatorLocation.address"
                    label="Address"
                    required
                  />
                  <InputComponentControlled
                    key={`tow-operator-city-${time}`}
                    placeholder="Auto fetched from the tow operator location"
                    name="towOperatorLocation.city"
                    label="City"
                  />
                  <InputComponentControlled
                    key={`tow-operator-zip-${time}`}
                    placeholder="Auto fetched from the tow operator location"
                    name="towOperatorLocation.zip"
                    label="Zip"
                  />
                </Stack>
              </Box>
            ) : null}
            {/* Pickup */}
            <Box
              key={`pickup-location-${time}`}
              mt={4}
              p={4}
              borderRadius="lg"
              borderWidth="1px"
              bg={locationBg}
              borderColor={locationBorder}
              shadow="sm"
            >
              <Text fontSize="lg" fontWeight="medium" color={locationText} mb={4}>
                Pickup Location
              </Text>
              <Stack flexDir={{ md: 'row', base: 'column' }}>
                <InputComponentControlled
                  key={`pickup-lat-${time}`}
                  placeholder="Auto fetched from the pickup location"
                  readOnly
                  name="location.lat"
                  label="Latitude"
                />
                <InputComponentControlled
                  key={`pickup-lng-${time}`}
                  placeholder="Auto fetched from the pickup location"
                  readOnly
                  name="location.lng"
                  label="Longitude"
                />
              </Stack>
              <Stack flexDir={{ md: 'row', base: 'column' }}>
                <InputComponentControlled
                  key={`pickup-address-${time}`}
                  placeholder="Auto fetched from the pickup location"
                  name="location.address"
                  label="Address"
                  required
                />
                <InputComponentControlled
                  key={`pickup-city-${time}`}
                  placeholder="Auto fetched from the pickup location"
                  name="location.city"
                  label="City"
                />
                <InputComponentControlled
                  key={`pickup-zip-${time}`}
                  placeholder="Auto fetched from the pickup location"
                  name="location.zip"
                  label="Zip"
                />
              </Stack>
            </Box>

            {/* Destination */}
            {self?.userType === 'parking-spaces-provider-owner' ? null : (
              <Box
                key={`destination-location-${time}`}
                mt={4}
                p={4}
                borderRadius="lg"
                borderWidth="1px"
                bg={locationBg}
                borderColor={locationBorder}
                shadow="sm"
              >
                <Text fontSize="lg" fontWeight="medium" color={locationText} mb={4}>
                  Destination
                </Text>

                {/* Show selected VSF info for PPI tow types */}
                {towType === 'PPI' && selectedVSF && (
                  <Box mb={4} p={3} bg={selectedVSFBg} rounded="md" border="1px solid" borderColor={selectedVSFBorder}>
                    <Text fontSize="sm" fontWeight="medium" color={selectedVSFText} mb={1}>
                      Selected VSF: {selectedVSF.companyName || selectedVSF.name}
                    </Text>
                    <Text fontSize="xs" color={selectedVSFSubText}>
                      {selectedVSF.physicalAddress}, {selectedVSF.city}, {selectedVSF.state} {selectedVSF.zipcode}
                    </Text>
                  </Box>
                )}

                {/* Regular destination fields for non-PPI or when no VSF selected */}
                {!(towType === 'PPI' && selectedVSF) && (
                  <>
                    <Stack flexDir={{ md: 'row', base: 'column' }}>
                      <InputComponentControlled
                        key={`destination-lat-${time}`}
                        placeholder="Auto fetched from the pickup location"
                        readOnly
                        name="destination.lat"
                        label="Latitude"
                      />
                      <InputComponentControlled
                        key={`destination-lng-${time}`}
                        placeholder="Auto fetched from the pickup location"
                        readOnly
                        name="destination.lng"
                        label="Longitude"
                      />
                    </Stack>
                    <Stack flexDir={{ md: 'row', base: 'column' }}>
                      <InputComponentControlled
                        key={`destination-address-${time}`}
                        placeholder="Auto fetched from the pickup location"
                        name="destination.address"
                        label="Address"
                        required
                      />
                      <InputComponentControlled
                        key={`destination-city-${time}`}
                        placeholder="Auto fetched from the pickup location"
                        name="destination.city"
                        label="City"
                      />
                      <InputComponentControlled
                        key={`destination-zip-${time}`}
                        placeholder="Auto fetched from the pickup location"
                        name="destination.zip"
                        label="Zip"
                      />
                    </Stack>
                  </>
                )}
              </Box>
            )}
          </>
        )}
      </FormSection>
    </>
  );
});
