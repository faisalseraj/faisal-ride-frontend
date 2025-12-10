'use client';

import { AlertCircle, Check, MapPin, X } from 'lucide-react';
import { Box, Flex, HStack, Spinner, Text, VStack, useBreakpointValue } from '@chakra-ui/react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { useCallback, useEffect, useState } from 'react';

import ButtonComponent from '@/components/Buttons/Button';
import { ScrapedVSF } from '@/app/_services/vsf.service';
import { VSFMapComponent } from './VSFMapComponent';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useGoogleMaps } from '@/app/_hooks/useGoogleMaps';

interface VSFGeocodingModalProps {
  isOpen: boolean;
  onClose: () => void;
  companies: ScrapedVSF[];
  onGeocodingComplete: (geocodedCompanies: ScrapedVSF[]) => void;
}

interface GeocodingResult {
  company: ScrapedVSF;
  lat: number;
  lng: number;
  address: string;
  status: 'success' | 'error' | 'pending';
  error?: string;
}

export function VSFGeocodingModal({ isOpen, onClose, companies, onGeocodingComplete }: VSFGeocodingModalProps) {
  const [geocodingResults, setGeocodingResults] = useState<GeocodingResult[]>([]);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showMap, setShowMap] = useState(false);
  const [hasStartedGeocoding, setHasStartedGeocoding] = useState(false);
  const { isLoaded: isGoogleMapsReady, loadError: googleMapsError } = useGoogleMaps();
  // Responsive design
  const isMobile = useBreakpointValue({ base: true, md: false });
  const modalSize = useBreakpointValue({ base: 'full', md: 'xl' }) as 'full' | 'xl';

  // Theme colors
  const modalBg = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.700', 'gray.300');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const successColor = useColorModeValue('green.500', 'green.400');
  const errorColor = useColorModeValue('red.500', 'red.400');
  const pendingColor = useColorModeValue('yellow.500', 'yellow.400');
  const statsBg = useColorModeValue('gray.50', 'gray.700');
  const googleMapsLoadingBg = useColorModeValue('blue.50', 'blue.900');
  const hoverBg = useColorModeValue('gray.50', 'gray.700');
    // Google Maps loading handled by GoogleMapComponent

  // Check for Google Maps availability

  // Geocode a single address
  const geocodeAddress = useCallback(
    async (address: string): Promise<{ lat: number; lng: number; formatted_address: string } | null> => {
      if (typeof window === 'undefined' || !window.google?.maps) return null;

      return new Promise((resolve) => {
        const geocoder = new window.google.maps.Geocoder();
        geocoder.geocode({ address }, (results, status) => {
          if (status === 'OK' && results && results[0]) {
            const location = results[0].geometry.location;
            resolve({
              lat: location.lat(),
              lng: location.lng(),
              formatted_address: results[0].formatted_address,
            });
          } else {
            resolve(null);
          }
        });
      });
    },
    []
  );

  // Start geocoding process
  const startGeocoding = useCallback(async () => {
    console.log('startGeocoding called', { isGoogleMapsReady, hasStartedGeocoding, companiesLength: companies.length });
    
    if (!isGoogleMapsReady) {
      console.error('Google Maps not ready yet');
      return;
    }

    if (hasStartedGeocoding) {
      console.log('Geocoding already started');
      return;
    }

    console.log('Starting geocoding process...');
    setHasStartedGeocoding(true);
    setIsGeocoding(true);
    setCurrentIndex(0);

    for (let i = 0; i < companies.length; i++) {
      const company = companies[i];
      const address = `${company.physicalAddress}, ${company.city}, ${company.state} ${company.zipcode}`;

      console.log(`Geocoding ${i + 1}/${companies.length}: ${address}`);
      setCurrentIndex(i);

      try {
        const result = await geocodeAddress(address);
        console.log(`Geocoding result for ${i + 1}:`, result);
        if (result) {
          setGeocodingResults((prev) =>
            prev.map((item, index) =>
              index === i
                ? {
                    ...item,
                    lat: result.lat,
                    lng: result.lng,
                    address: result.formatted_address,
                    status: 'success' as const,
                  }
                : item
            )
          );

          // Geocoding successful
        } else {
          setGeocodingResults((prev) =>
            prev.map((item, index) =>
              index === i
                ? {
                    ...item,
                    status: 'error' as const,
                    error: 'Address not found',
                  }
                : item
            )
          );
        }
      } catch (error) {
        setGeocodingResults((prev) =>
          prev.map((item, index) =>
            index === i
              ? {
                  ...item,
                  status: 'error' as const,
                  error: 'Geocoding failed',
                }
              : item
          )
        );
      }

      // Small delay to prevent rate limiting
      await new Promise((resolve) => setTimeout(resolve, 200));
    }

    console.log('Geocoding process completed');
    setIsGeocoding(false);
  }, [isGoogleMapsReady, companies, geocodeAddress]);

  // Initialize geocoding results and start geocoding when ready
  useEffect(() => {
    if (isOpen && companies.length > 0) {
      const initialResults = companies.map((company) => ({
        company,
        lat: 0,
        lng: 0,
        address: '',
        status: 'pending' as const,
      }));
      setGeocodingResults(initialResults);
      setCurrentIndex(0);
      setHasStartedGeocoding(false); // Reset flag when modal opens
    }
  }, [isOpen, companies]);

  // Auto-start geocoding when Google Maps is ready
  useEffect(() => {
    if (isGoogleMapsReady && isOpen && companies.length > 0 && geocodingResults.length > 0 && !isGeocoding && !hasStartedGeocoding) {
      startGeocoding();
    }
  }, [isGoogleMapsReady, isOpen, companies.length, geocodingResults.length, isGeocoding, hasStartedGeocoding, startGeocoding]);

  // Convert geocoded results to VSF format
  const getGeocodedVSFs = () => {
    return geocodingResults
      .filter((result) => result.status === 'success')
      .map((result) => ({
        _id: result.company.mcrNumber, // Use MCR as temporary ID
        companyName: result.company.companyName || '',
        name: result.company.name,
        mcrNumber: result.company.mcrNumber,
        tdlrNumber: result.company.tdlrNumber || '',
        city: result.company.city,
        state: result.company.state,
        zipcode: result.company.zipcode,
        ownerOfficer: result.company.ownerOfficer || '',
        phone: result.company.phone || '',
        physicalAddress: result.company.physicalAddress,
        mailingAddress: result.company.mailingAddress || '',
        email: result.company.email || '',
        website: result.company.website || '',
        status: result.company.status || '',
        carrierType: result.company.carrierType || 'vsf',
        detailUrl: result.company.detailUrl || '',
        scrapedBy: result.company.scrapedBy || '',
        isActive: result.company.isActive || true,
        notes: result.company.notes || '',
        lat: result.lat,
        lng: result.lng,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }));
  };

  // Handle completion
  const handleComplete = () => {
    const successfulResults = getGeocodedVSFs();
    onGeocodingComplete(successfulResults);
    onClose();
  };

  // Get statistics
  const stats = {
    total: geocodingResults.length,
    success: geocodingResults.filter((r) => r.status === 'success').length,
    error: geocodingResults.filter((r) => r.status === 'error').length,
    pending: geocodingResults.filter((r) => r.status === 'pending').length,
  };

  const currentResult = geocodingResults[currentIndex];
  const hasCoordinates = currentResult && currentResult.status === 'success';

  return (
    <DialogComponent isOpen={isOpen} onOpenChange={onClose} size={modalSize} title="VSF Geocoding & Location Verification">
      <VStack gap={6} align="stretch">
        {/* Statistics */}
        <Box p={4} bg={statsBg} rounded="lg">
          <HStack justify="space-between">
            <Text fontSize="sm" color={textColor}>
              Total Companies: <strong>{stats.total}</strong>
            </Text>
            <Text fontSize="sm" color={successColor}>
              Success: <strong>{stats.success}</strong>
            </Text>
            <Text fontSize="sm" color={errorColor}>
              Errors: <strong>{stats.error}</strong>
            </Text>
            <Text fontSize="sm" color={pendingColor}>
              Pending: <strong>{stats.pending}</strong>
            </Text>
          </HStack>
        </Box>

         {/* Google Maps Loading Status */}
         {!isGoogleMapsReady && (
           <Box p={4} bg={googleMapsLoadingBg} rounded="lg" border="1px solid" borderColor="blue.200">
             <HStack>
               <Spinner size="sm" color="blue.500" />
               <Text color="blue.600" fontSize="sm">
                 Loading Google Maps... Geocoding will start automatically once ready.
               </Text>
             </HStack>
           </Box>
         )}

         {/* Controls */}
         <Flex direction={isMobile ? 'column' : 'row'} justify="space-between" align="center" gap={4}>
           <HStack gap={2} wrap="wrap">
             {stats.success > 0 && (
               <ButtonComponent onClick={() => setShowMap(!showMap)} variant="secondary" size={isMobile ? 'sm' : 'md'}>
                 <HStack gap={1}>
                   <MapPin size={16} />
                   <Text>{showMap ? 'Hide Map' : 'Show Map'}</Text>
                 </HStack>
               </ButtonComponent>
             )}
           </HStack>

           {isGeocoding && (
             <HStack>
               <Spinner size="sm" />
               <Text fontSize="sm" color={textColor}>
                 Processing {currentIndex + 1} of {companies.length}
               </Text>
             </HStack>
           )}
         </Flex>

        {/* Map Component */}
        {showMap && stats.success > 0 && (
          <Box>
            <VSFMapComponent
              vsfs={getGeocodedVSFs()}
              height={isMobile ? '50vh' : '60vh'}
              showSelection={false}
              title="Geocoded VSF Locations"
            />
          </Box>
        )}

        {/* Company Details */}
        <Box
          maxH={isMobile ? '40vh' : '50vh'}
          overflowY="auto"
          border="1px solid"
          borderColor={borderColor}
          rounded="lg"
          p={2}
        >
          <VStack gap={3} align="stretch">
            {geocodingResults.map((result, index) => (
              <Box
                key={index}
                p={isMobile ? 3 : 4}
                border="1px solid"
                borderColor={index === currentIndex ? googleMapsLoadingBg : borderColor}
                bg={index === currentIndex ? googleMapsLoadingBg : modalBg}
                cursor="pointer"
                onClick={() => setCurrentIndex(index)}
                rounded="lg"
                _hover={{ bg: hoverBg }}
              >
                <HStack justify="space-between" mb={2}>
                  <Text fontWeight="semibold" fontSize={isMobile ? 'xs' : 'sm'} truncate>
                    {result.company.companyName || result.company.name}
                  </Text>
                  <HStack>
                    {result.status === 'success' && <Check size={16} color={successColor} />}
                    {result.status === 'error' && <X size={16} color={errorColor} />}
                    {result.status === 'pending' && <Spinner size="sm" />}
                  </HStack>
                </HStack>

                <Text fontSize="xs" color={textColor} mb={1}>
                  MCR: {result.company.mcrNumber}
                </Text>

                <Text fontSize="xs" color={textColor} mb={2} truncate>
                  {result.company.physicalAddress}, {result.company.city}, {result.company.state} {result.company.zipcode}
                </Text>

                {result.status === 'success' && (
                  <VStack align="start" gap={1}>
                    <Text fontSize="xs" color={successColor} truncate>
                      ✓ {result.address}
                    </Text>
                    <Text fontSize="xs" color={textColor}>
                      Lat: {result.lat.toFixed(6)}, Lng: {result.lng.toFixed(6)}
                    </Text>
                  </VStack>
                )}

                {result.status === 'error' && (
                  <Text fontSize="xs" color={errorColor}>
                    ✗ {result.error}
                  </Text>
                )}
              </Box>
            ))}
          </VStack>
        </Box>
      </VStack>

      <MainFooter>
        <Flex direction={isMobile ? 'column' : 'row'} gap={2} w="full">
          <ButtonComponent variant="secondary" onClick={onClose} size={isMobile ? 'sm' : 'md'} flex={isMobile ? 'none' : 1}>
            Cancel
          </ButtonComponent>
          <ButtonComponent
            onClick={handleComplete}
            disabled={stats.success === 0 || isGeocoding}
            isLoading={isGeocoding}
            colorScheme="green"
            size={isMobile ? 'sm' : 'md'}
            flex={isMobile ? 'none' : 1}
          >
            {isGeocoding ? `Geocoding... (${currentIndex + 1}/${companies.length})` : `Create ${stats.success} VSFs with Coordinates`}
          </ButtonComponent>
        </Flex>
      </MainFooter>
    </DialogComponent>
  );
}
