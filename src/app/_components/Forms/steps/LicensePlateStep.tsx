'use client';

import { Badge, Box, Flex, HStack, Image, Spinner, Text, VStack } from '@chakra-ui/react';
import React, { useCallback, useEffect, useState } from 'react';
import { useFieldArray, useFormContext } from 'react-hook-form';

import { FormSection } from './shared/FormSection';
import { History } from 'lucide-react';
import InputComponentControlled from '@/components/Inputs/CustomInputFieldControlled';
import { Newspaper } from 'lucide-react';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useHandleLicensePlateCrop } from '@/app/_hooks/useLicensePlateCrop';
import { useIsFieldEditable } from './shared/useIsFieldEditable';
import { useLocation } from '@/app/_hooks/useLocation';
import { useParams } from 'next/navigation';
import { useRecentLicensePlates } from '@/app/_hooks/useRecentLicensePlates';
import { useSelf } from '@/app/_hooks/useSelf';

export const LicensePlateStep = () => {
  const { control, watch, setValue } = useFormContext();
  const { fields, remove } = useFieldArray({ control, name: 'licensePlates' });
  const { onFileUploadComplete, isLoading, file, signedUrls, time, setTime } = useHandleLicensePlateCrop();
  const { isEditable } = useIsFieldEditable();
  const id = useParams()['towRequestId'] as string;
  const { address, error, loading } = useLocation();
  const { self } = useSelf();
  
  // Fetch recent license plates only for new tow requests
  const isNewRequest = id === 'new';
  const { recentPlates, isLoading: isLoadingRecentPlates } = useRecentLicensePlates(isNewRequest, 8);
  
  // Track which recent plate is selected (for visual feedback)
  const [selectedRecentPlate, setSelectedRecentPlate] = useState<string | null>(null);

  const plateBoxBg = useColorModeValue('gray.50', 'gray.700');
  const plateBoxBorder = useColorModeValue('gray.200', 'gray.600');
  const plateBoxText = useColorModeValue('gray.800', 'gray.100');
  const towTypeTextColor = useColorModeValue('gray.700', 'gray.300');
  const hoverBg = useColorModeValue('gray.50', 'gray.600');

  const towType = watch('towType');
  const radioBg = useColorModeValue('white', 'gray.700');
  const radioBorder = useColorModeValue('gray.200', 'gray.600');
  const selectedBg = useColorModeValue('blue.50', 'blue.900');
  const selectedBorder = useColorModeValue('blue.500', 'blue.400');
  
  // Colors for recent plates badges
  const badgeBg = useColorModeValue('gray.100', 'gray.600');
  const badgeHoverBg = useColorModeValue('blue.100', 'blue.800');
  const badgeSelectedBg = useColorModeValue('blue.200', 'blue.700');
  const badgeTextColor = useColorModeValue('gray.700', 'gray.100');
  const recentPlatesSectionBg = useColorModeValue('blue.50', 'gray.750');
  
  // State for signed URLs when using recent plates
  const [recentPlateSignedUrls, setRecentPlateSignedUrls] = useState<{
    signedCroppedImage: string | null;
    signedCompleteImage: string | null;
  }>({ signedCroppedImage: null, signedCompleteImage: null });
  
  // Handler for selecting a recent license plate
  const handleSelectRecentPlate = useCallback((plate: typeof recentPlates[0]) => {
    // Set the plate text and images using the unsigned S3 keys
    setValue('licensePlates.[0].plateText', plate.plateText, {
      shouldDirty: true,
      shouldTouch: true,
    });
    setValue('licensePlates.[0].croppedImage', plate.croppedImage);
    setValue('licensePlates.[0].completeImage', plate.completeImage);
    
    // Use the signed URLs from the recent plate for display
    setRecentPlateSignedUrls({
      signedCroppedImage: plate.signedCroppedImage || null,
      signedCompleteImage: plate.signedCompleteImage || null,
    });
    
    // Track the selection for visual feedback
    setSelectedRecentPlate(plate.plateText);
    
    // Update time to trigger re-render of images
    setTime(new Date().toISOString());
  }, [setValue, setTime]);
  
  // Get the effective signed URLs (prefer hook's if available, else recent plate's)
  const effectiveSignedUrls = {
    signedCroppedImage: signedUrls.signedCroppedImage || recentPlateSignedUrls.signedCroppedImage,
    signedCompleteImage: signedUrls.signedCompleteImage || recentPlateSignedUrls.signedCompleteImage,
  };
  
  // Clear recent plate signed URLs when a new scan is performed
  useEffect(() => {
    if (signedUrls.signedCroppedImage || signedUrls.signedCompleteImage) {
      setRecentPlateSignedUrls({ signedCroppedImage: null, signedCompleteImage: null });
      setSelectedRecentPlate(null);
    }
  }, [signedUrls.signedCroppedImage, signedUrls.signedCompleteImage]);

  useEffect(() => {
    if (address) {
      if (address.lat !== watch('location.lat') || address.lng !== watch('location.lng')) {
        setValue('location', address, { shouldDirty: true });
        if (self?.userType === 'tow-company-employee' && self?.isTowOperator && id === 'new') {
          setValue('towOperatorLocation', address, { shouldDirty: true });
        }
      }
    }
    if (self?.driverBadgeNumber) {
      setValue('driverBadgeNumber', self?.driverBadgeNumber, { shouldDirty: true });
    }
  }, [address, error, loading, watch('location')]);

  return (
    <FormSection title="License Plate & Tow Type" icon={Newspaper}>
      <VStack gap={4} align="stretch">
        {/* Location Address Display */}
        {address && (
          <Box p={4} borderWidth="1px" rounded="md" bg={plateBoxBg} borderColor={plateBoxBorder}>
            <Text fontSize="sm" fontWeight="medium" mb={2} color={towTypeTextColor}>
              Current Location
            </Text>
            <InputComponentControlled
              name="location.address"
              label="Address"
              value={address.address}
              readOnly
              placeholder="Location will be automatically detected"
            />
          </Box>
        )}

        {fields.map((field, index) => (
          <Box key={field.id} p={4} borderWidth="1px" rounded="md" bg={plateBoxBg} borderColor={plateBoxBorder}>
            <InputComponentControlled
              key={`plate text -${time}`}
              name={`licensePlates.${index}.plateText`}
              label="License Plate Number"
              type="camera"
              placeholder="Scan license plate number"
              required
              isLoading={isLoading}
              readOnly={true}
              onFileUploadComplete={onFileUploadComplete}
            />
            
            {/* Recent License Plates Section */}
            {isNewRequest && index === 0 && (
              <Box mt={3} p={3} borderRadius="md" bg={recentPlatesSectionBg}>
                <Flex alignItems="center" gap={2} mb={2}>
                  <History size={14} />
                  <Text fontSize="xs" fontWeight="medium" color={towTypeTextColor}>
                    Recent Plates
                  </Text>
                  {isLoadingRecentPlates && <Spinner size="xs" />}
                </Flex>
                
                {recentPlates.length > 0 ? (
                  <Flex flexWrap="wrap" gap={2}>
                    {recentPlates.map((plate) => {
                      const isSelected = selectedRecentPlate === plate.plateText || 
                        watch('licensePlates.[0].plateText') === plate.plateText;
                      
                      return (
                        <Badge
                          key={plate.plateText}
                          px={3}
                          py={1.5}
                          borderRadius="full"
                          cursor="pointer"
                          fontSize="xs"
                          fontWeight="semibold"
                          bg={isSelected ? badgeSelectedBg : badgeBg}
                          color={badgeTextColor}
                          borderWidth={isSelected ? '2px' : '1px'}
                          borderColor={isSelected ? selectedBorder : 'transparent'}
                          _hover={{ 
                            bg: isSelected ? badgeSelectedBg : badgeHoverBg,
                            transform: 'scale(1.02)',
                          }}
                          transition="all 0.15s ease"
                          onClick={() => handleSelectRecentPlate(plate)}
                          title={plate.vehicleInfo ? `${plate.vehicleInfo}` : 'Click to select'}
                        >
                          {plate.plateText}
                          {plate.vehicleInfo && (
                            <Text as="span" fontWeight="normal" ml={1} opacity={0.7}>
                              ({plate.vehicleInfo})
                            </Text>
                          )}
                        </Badge>
                      );
                    })}
                  </Flex>
                ) : !isLoadingRecentPlates ? (
                  <Text fontSize="xs" color="gray.500">
                    No recent plates found
                  </Text>
                ) : null}
              </Box>
            )}

            <HStack flexDir={{ md: 'row', base: 'column' }} alignItems={'flex-start'} gap={8} mt={4}>
              {(watch(`licensePlates.${index}.croppedImage`) || effectiveSignedUrls.signedCroppedImage) && (
                <Image
                  borderRadius={'md'}
                  maxW="200px"
                  src={
                    effectiveSignedUrls.signedCroppedImage
                      ? effectiveSignedUrls.signedCroppedImage
                      : watch(`licensePlates.${index}.croppedImage`)
                  }
                />
              )}
              {(watch(`licensePlates.${index}.completeImage`) || effectiveSignedUrls.signedCompleteImage) && (
                <Image
                  borderRadius={'md'}
                  maxW="200px"
                  src={
                    effectiveSignedUrls.signedCompleteImage
                      ? effectiveSignedUrls.signedCompleteImage
                      : watch(`licensePlates.${index}.completeImage`)
                  }
                />
              )}
            </HStack>
          </Box>
        ))}

        {/* Tow Type Radio Buttons */}
        <Box mt={6} p={4} borderWidth="1px" rounded="md" bg={plateBoxBg} borderColor={plateBoxBorder}>
          <Text fontSize="sm" fontWeight="medium" mb={3} color={towTypeTextColor}>
            Tow Type *
          </Text>
          <HStack gap={4} flexWrap="wrap">
            {/* <Box
              p={3}
              borderWidth="2px"
              borderRadius="md"
              cursor="pointer"
              bg={towType === 'PPI' ? selectedBg : radioBg}
              borderColor={towType === 'PPI' ? selectedBorder : radioBorder}
              onClick={() => setValue('towType', 'PPI')}
              _hover={{ bg: towType === 'PPI' ? selectedBg : hoverBg }}
              minW={{md: "200px", base: "100%"}}
            >
              <HStack>
                <Box
                  w={4}
                  h={4}
                  borderRadius="full"
                  borderWidth="2px"
                  borderColor={towType === 'PPI' ? selectedBorder : radioBorder}
                  bg={towType === 'PPI' ? selectedBorder : 'transparent'}
                />
                <Text fontWeight={towType === 'PPI' ? 'semibold' : 'normal'}>PPI (Private Property Impound)</Text>
              </HStack>
            </Box> */}
            <Box
              p={3}
              borderWidth="2px"
              borderRadius="md"
              cursor="pointer"
              bg={towType === 'Consent' ? selectedBg : radioBg}
              borderColor={towType === 'Consent' ? selectedBorder : radioBorder}
              onClick={() => setValue('towType', 'Consent')}
              _hover={{ bg: towType === 'Consent' ? selectedBg : hoverBg }}
              minW={{md: "200px", base: "100%"}}
            >
              <HStack>
                <Box
                  w={4}
                  h={4}
                  borderRadius="full"
                  borderWidth="2px"
                  borderColor={towType === 'Consent' ? selectedBorder : radioBorder}
                  bg={towType === 'Consent' ? selectedBorder : 'transparent'}
                />
                <Text fontWeight={towType === 'Consent' ? 'semibold' : 'normal'}>Consent</Text>
              </HStack>
            </Box>
          </HStack>
        </Box>
      </VStack>
    </FormSection>
  );
};
