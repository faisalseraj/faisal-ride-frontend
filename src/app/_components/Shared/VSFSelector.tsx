'use client';

import {
  Alert,
  Badge,
  Box,
  HStack,
  List,
  ListItem,
  Spinner,
  Stack,
  Text,
  VStack,
} from '@chakra-ui/react';
import { MapPin, Phone, Search } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { VSF, vsfService } from '@/app/_services/vsf.service';

import ButtonComponent from '@/components/Buttons/Button';
import InputComponentControlled from '@/components/Inputs/CustomInputFieldControlled';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useFormContext } from 'react-hook-form';

interface VSFSelectorProps {
  onVSFSelect: (vsf: VSF) => void;
  selectedVSF?: VSF | null;
  location?: {
    lat: string;
    lng: string;
    city?: string;
    state?: string;
    zipcode?: string;
  };
}

// Calculate distance between two coordinates using Haversine formula
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 3959; // Earth's radius in miles
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

// Calculate relevance score for VSF ordering
const calculateRelevanceScore = (vsf: VSF, location?: { lat: string; lng: string; city?: string; state?: string; zipcode?: string }): number => {
  let score = 0;
  
  // Distance score (closer is better)
  if (location?.lat && location?.lng && vsf?.lat && vsf?.lng) {
    const distance = calculateDistance(
      parseFloat(location.lat),
      parseFloat(location.lng),
      vsf?.lat || 0,
      vsf?.lng || 0
    );
    // Closer facilities get higher scores (inverse of distance)
    score += Math.max(0, 100 - distance);
  }
  
  // City match bonus
  if (location?.city && vsf.city?.toLowerCase() === location.city.toLowerCase()) {
    score += 50;
  }
  
  // State match bonus
  if (location?.state && vsf.state?.toLowerCase() === location.state.toLowerCase()) {
    score += 30;
  }
  
  // Zipcode match bonus
  if (location?.zipcode && vsf.zipcode === location.zipcode) {
    score += 40;
  }
  
  // Active status bonus
  if (vsf.isActive) {
    score += 20;
  }
  
  // Has coordinates bonus (more reliable)
  if (vsf?.lat && vsf?.lng) {
    score += 10;
  }
  
  return score;
};

export const VSFSelector: React.FC<VSFSelectorProps> = ({
  onVSFSelect,
  selectedVSF,
  location,
}) => {
  const [vsfs, setVSFs] = useState<VSF[]>([]);
  const [filteredVSFs, setFilteredVSFs] = useState<VSF[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showList, setShowList] = useState(false);

  const { setValue } = useFormContext();

  // Theme colors
  const bg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const selectedBg = useColorModeValue('blue.50', 'blue.900');
  const selectedBorder = useColorModeValue('blue.500', 'blue.400');
  const textColor = useColorModeValue('gray.700', 'gray.300');
  const subTextColor = useColorModeValue('gray.500', 'gray.400');

  // Fetch VSFs based on location
  useEffect(() => {
    const fetchVSFs = async () => {
      if (!location?.city && !location?.state && !location?.zipcode) {
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const filters: any = {
          isActive: true,
          carrierType: 'vsf',
          limit: 100, // Get more results for better ordering
        };

        if (location.city) filters.city = location.city;
        if (location.state) filters.state = location.state;
        if (location.zipcode) filters.zipcode = location.zipcode;

        const response = await vsfService.getVSFs(filters);
        const vsfResults = response?.results || [];
        
        // Sort VSFs by relevance score (highest first)
        const sortedVSFs = vsfResults.sort((a, b) => {
          const scoreA = calculateRelevanceScore(a, location);
          const scoreB = calculateRelevanceScore(b, location);
          return scoreB - scoreA; // Descending order
        });
        
        setVSFs(sortedVSFs);
        setFilteredVSFs(sortedVSFs);
      } catch (err) {
        console.error('Error fetching VSFs:', err);
        setError('Failed to load VSF facilities. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchVSFs();
  }, [location?.city, location?.state, location?.zipcode]);

  // Filter VSFs based on search term
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredVSFs(vsfs);
    } else {
      const filtered = vsfs.filter(
        (vsf) =>
          vsf.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          vsf.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          vsf.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
          vsf.physicalAddress.toLowerCase().includes(searchTerm.toLowerCase())
      );
      
      // Re-sort filtered results by relevance score
      const sortedFiltered = filtered.sort((a, b) => {
        const scoreA = calculateRelevanceScore(a, location);
        const scoreB = calculateRelevanceScore(b, location);
        return scoreB - scoreA; // Descending order
      });
      
      setFilteredVSFs(sortedFiltered);
    }
  }, [searchTerm, vsfs, location]);

  const handleVSFSelect = (vsf: VSF) => {
    onVSFSelect(vsf);
    setShowList(false);
    
    // Update form values
    setValue('destination.address', vsf.physicalAddress);
    setValue('destination.city', vsf.city);
    setValue('destination.state', vsf.state);
    setValue('destination.zip', vsf.zipcode);
    setValue('destination.lat', vsf.lat?.toString() || '');
    setValue('destination.lng', vsf.lng?.toString() || '');
  };

  const handleInputClick = () => {
    setShowList(true);
  };

  const handleInputBlur = () => {
    // Delay hiding to allow for selection
    setTimeout(() => setShowList(false), 200);
  };

  return (
    <Box position="relative" w="100%">
      <VStack align="stretch" gap={4}>
        <Text fontSize="sm" fontWeight="medium" color={textColor}>
          Select VSF Facility (Required for PPI)
        </Text>
        
        <InputComponentControlled
          name="vsf-search"
          label=""
          placeholder="Search VSF facilities..."
          value={selectedVSF ? `${selectedVSF.companyName} - ${selectedVSF.city}` : searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onClick={handleInputClick}
          onBlur={handleInputBlur}
          readOnly={!!selectedVSF}
          startElement={<Search size={16} />}
        />

        {selectedVSF && (
          <ButtonComponent
            size="sm"
            onClick={() => {
              onVSFSelect(null as any);
              setSearchTerm('');
              setValue('destination.address', '');
              setValue('destination.city', '');
              setValue('destination.state', '');
              setValue('destination.zip', '');
              setValue('destination.lat', '');
              setValue('destination.lng', '');
            }}
            className="btn-gray"
          >
            Clear Selection
          </ButtonComponent>
        )}

        {error && (
          <Alert.Root status="error" size="sm">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>Error</Alert.Title>
              <Alert.Description>{error}</Alert.Description>
            </Alert.Content>
          </Alert.Root>
        )}

        {isLoading && (
          <HStack justify="center" py={4}>
            <Spinner size="sm" />
            <Text fontSize="sm" color={subTextColor}>
              Loading VSF facilities...
            </Text>
          </HStack>
        )}

        {showList && !isLoading && filteredVSFs.length > 0 && (
          <Box
            position="absolute"
            top="100%"
            left={0}
            right={0}
            zIndex={1000}
            bg={bg}
            border="1px solid"
            borderColor={borderColor}
            borderRadius="md"
            shadow="lg"
            maxH="400px"
            overflowY="auto"
          >
            <List.Root>
              {filteredVSFs.map((vsf, index) => (
                <React.Fragment key={vsf._id}>
                  <List.Item
                    p={3}
                    cursor="pointer"
                    _hover={{ bg: selectedBg }}
                    onClick={() => handleVSFSelect(vsf)}
                    borderBottom={index < filteredVSFs.length - 1 ? '1px solid' : 'none'}
                    borderColor={borderColor}
                  >
                    <VStack align="stretch" gap={2}>
                      <HStack justify="space-between" align="flex-start">
                        <VStack align="flex-start" gap={1} flex={1}>
                          <Text fontWeight="semibold" fontSize="sm" color={textColor}>
                            {vsf.companyName}
                          </Text>
                          <Text fontSize="xs" color={subTextColor}>
                            {vsf.name}
                          </Text>
                        </VStack>
                        <Badge
                          colorScheme={vsf.isActive ? 'green' : 'red'}
                          fontSize="xs"
                        >
                          {vsf.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </HStack>

                      <HStack gap={4} fontSize="xs" color={subTextColor}>
                        <HStack gap={1}>
                          <MapPin size={12} />
                          <Text>{vsf.city}, {vsf.state} {vsf.zipcode}</Text>
                        </HStack>
                        {vsf.phone && (
                          <HStack gap={1}>
                            <Phone size={12} />
                            <Text>{vsf.phone}</Text>
                          </HStack>
                        )}
                        {location?.lat && location?.lng && vsf?.lat && vsf?.lng && (
                          <HStack gap={1}>
                            <Text fontWeight="medium">
                              {calculateDistance(
                                parseFloat(location.lat),
                                parseFloat(location.lng),
                                vsf?.lat || 0,
                                vsf?.lng || 0
                              ).toFixed(1)} mi
                            </Text>
                          </HStack>
                        )}
                      </HStack>

                      <Text fontSize="xs" color={subTextColor} truncate>
                        {vsf.physicalAddress}
                      </Text>

                      {vsf.mcrNumber && (
                        <Text fontSize="xs" color={subTextColor}>
                          MCR: {vsf.mcrNumber}
                        </Text>
                      )}
                    </VStack>
                  </List.Item>
                </React.Fragment>
              ))}
            </List.Root>
          </Box>
        )}

        {showList && !isLoading && filteredVSFs.length === 0 && searchTerm && (
          <Box
            position="absolute"
            top="100%"
            left={0}
            right={0}
            zIndex={1000}
            bg={bg}
            border="1px solid"
            borderColor={borderColor}
            borderRadius="md"
            shadow="lg"
            p={4}
          >
            <Text fontSize="sm" color={subTextColor} textAlign="center">
              No VSF facilities found matching "{searchTerm}"
            </Text>
          </Box>
        )}
      </VStack>
    </Box>
  );
};
