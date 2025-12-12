'use client';

import {
  Alert,
  AlertDescription,
  AlertTitle,
  Box,
  Card,
  Checkbox,
  Flex,
  HStack,
  Heading,
  IconButton,
  Stack,
  Text,
  VStack,
  Wrap,
  WrapItem,
} from '@chakra-ui/react';
import { ArrowLeft, Check, Download, Filter, Plus, Search, X } from 'lucide-react';
import { ScrapedVSF, VSF } from '@/app/_services/vsf.service';

import ButtonComponent from '@/components/Buttons/Button';
import CustomInputField from '@/components/Inputs/CustomInputField';
import { CustomTable } from './Table';
import InputComponent from '@/components/Inputs/CustomInputField';
import { SimpleSelect } from '@/components/Inputs/SelectInput';
import { VSFGeocodingModal } from './VSFGeocodingModal';
import { pick } from 'lodash';
import { toaster } from '@/components/ui/toaster';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useVSFScraping } from '@/app/_hooks/useVSFScraping';

export function VSFScrapingPage() {
  const router = useRouter();
  const [isGeocodingModalOpen, setIsGeocodingModalOpen] = useState(false);
  const [geocodedCompanies, setGeocodedCompanies] = useState<ScrapedVSF[]>([]);
  const [showOnlyWithCoordinates, setShowOnlyWithCoordinates] = useState(false);

  const {
    zipcodes,
    setZipcodes,
    carrierType,
    setCarrierType,
    delay,
    setDelay,
    scrapedData,
    selectedCompanies,
    showNonExistingOnly,
    setShowNonExistingOnly,
    filteredCompanies: baseFilteredCompanies,
    stats,
    scrapeMutation,
    bulkCreateMutation,
    handleScrape,
    handleSelectAll,
    handleDeselectAll,
    handleToggleSelection,
    handleBulkCreate,
  } = useVSFScraping();

  // Additional filtering for coordinates
  const filteredCompanies = baseFilteredCompanies.filter((company) => {
    if (showOnlyWithCoordinates) {
      return company.lat && company.lng;
    }
    return true;
  });

  // Geocoding handlers
  const handleGeocodingComplete = async (geocoded: ScrapedVSF[]) => {
    setGeocodedCompanies(geocoded);

    // Show success message
    toaster.create({
      title: 'Geocoding Complete',
      description: `Successfully geocoded ${geocoded.length} companies with coordinates`,
      type: 'success',
      duration: 5000,
    });

    // Automatically create the geocoded companies

    const payload = geocoded
      .filter((company) => company.lat && company.lng)
      .map((company) =>
        pick(company, [
          'companyName',
          'name',
          'physicalAddress',
          'mcrNumber',
          'ownerOfficer',
          'city',
          'state',
          'zipcode',
          'phone',
          'status',
          'isActive',
          'lat',
          'lng',
          'carrierType',
        ])
      );
    try {
      await bulkCreateMutation.mutateAsync({ companies: payload as any });
      setIsGeocodingModalOpen(false);
    } catch (error) {
      console.error('Failed to create geocoded companies:', error);
    }
  };

  const handleCreateWithGeocoding = () => {
    if (selectedCompanies.length === 0) return;
    setIsGeocodingModalOpen(true);
  };

  const handleCreateWithoutGeocoding = () => {
    handleBulkCreate();
  };

  // Theme colors
  const bgColor = useColorModeValue('gray.50', 'gray.900');
  const cardBg = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.700', 'gray.300');
  const borderColor = useColorModeValue('gray.200', 'gray.600');

  // Table fields
  const tableFields = [
    { key: 'select', label: 'Select', align: 'center' },
    { key: 'companyName', label: 'Company Name', align: 'left' },
    { key: 'physicalAddress', label: 'Address', align: 'left' },
    // { key: 'name', label: 'Name', align: 'left' },
    { key: 'mcrNumber', label: 'MCR Number', align: 'left' },
    { key: 'city', label: 'City', align: 'left' },
    { key: 'state', label: 'State', align: 'left' },
    { key: 'zipcode', label: 'Zipcode', align: 'left' },
    { key: 'phone', label: 'Phone', align: 'left' },
    { key: 'status', label: 'Status', align: 'center' },
    { key: 'isNew', label: 'New', align: 'center' },
  ];

  // Table data with selection and new status
  const tableData = filteredCompanies.map((company) => {
    // Check if this company exists in the database
    const isExisting = company.isExisting || false; // This should come from the hook

    return {
      ...company,
      select: (
        <InputComponent
          type="checkbox"
          checked={selectedCompanies.includes(company.mcrNumber)}
          onChange={() => handleToggleSelection(company.mcrNumber)}
        />
      ),
      isNew: (
        <Box
          px={2}
          py={1}
          borderRadius="md"
          bg={isExisting ? 'green.100' : 'red.100'}
          color={isExisting ? 'green.800' : 'red.800'}
          fontSize="xs"
          fontWeight="bold"
        >
          {isExisting ? 'EXISTING' : 'NEW'}
        </Box>
      ),
    };
  });

  return (
    <Box bg={bgColor} minH="100vh" p={6}>
      <VStack gap={6} align="stretch">
        {/* Header */}
        <Flex justify="space-between" align="center">
          <VStack align="start" gap={2}>
            <HStack gap={4}>
              <IconButton variant="ghost" onClick={() => router.back()} aria-label="Go back">
                <ArrowLeft />
              </IconButton>
              <VStack align="start" gap={0}>
                <Heading size="lg" color={textColor}>
                  VSF Scraping
                </Heading>
                <Text color={textColor} fontSize="sm">
                  Scrape and manage VSF data from TDLR
                </Text>
              </VStack>
            </HStack>
          </VStack>
        </Flex>

        {/* Scraping Controls */}
        <Card.Root bg={cardBg}>
          <Card.Body>
            <VStack gap={4}>
              <Heading size="md" color={textColor}>
                Scraping Configuration
              </Heading>
              <Wrap gap={4} w="full" alignItems={'flex-end'} justifyContent={'flex-end'}>
                <WrapItem flex="2" minW="300px">
                  <CustomInputField
                    label="Zipcodes"
                    placeholder="Enter zipcodes separated by commas (e.g., 76541, 76542, 78701)"
                    value={zipcodes}
                    onChange={(e: any) => setZipcodes(e.target.value)}
                  />
                </WrapItem>
                <WrapItem minW="150px">
                  <Box w="full">
                    <Text mb={2} fontSize="sm" color={textColor}>
                      Carrier Type
                    </Text>
                    <SimpleSelect
                      defaultValue={carrierType}
                      onChange={(e: any) => setCarrierType(e.target.value as 'vsf' | 'tow')}
                      options={[
                        { value: 'vsf', label: 'VSF' },
                        { value: 'tow', label: 'Tow' },
                      ]}
                    />
                  </Box>
                </WrapItem>
                <WrapItem minW="120px">
                  <CustomInputField
                    label="Delay (seconds)"
                    type="number"
                    value={delay.toString()}
                    onChange={(e: any) => setDelay(Number(e.target.value))}
                    min="0.5"
                    max="10"
                    step="0.5"
                  />
                </WrapItem>
                <WrapItem>
                  <ButtonComponent onClick={handleScrape} isLoading={scrapeMutation.isPending}>
                    <Download />
                    Start Scraping
                  </ButtonComponent>
                </WrapItem>
              </Wrap>
            </VStack>
          </Card.Body>
        </Card.Root>

        {/* Scraping Information */}
        {!scrapedData && (
          <Alert.Root status="info">
            <Alert.Title>Ready to Scrape</Alert.Title>
            <Alert.Description>
              Enter zipcodes above and click "Start Scraping" to begin scraping VSF data from TDLR. The process may take a
              few minutes depending on the number of zipcodes.
            </Alert.Description>
          </Alert.Root>
        )}

        {/* Results Section */}
        {scrapedData && (
          <>
            {/* Stats Cards */}
            {stats && (
              <Wrap gap={4}>
                <WrapItem>
                  <Card.Root bg={cardBg} p={4} minW="200px">
                    <Card.Body>
                      <VStack align="start" gap={2}>
                        <Text fontSize="sm" color={textColor} opacity={0.7}>
                          Total Companies
                        </Text>
                        <Text fontSize="2xl" fontWeight="bold" color={textColor}>
                          {stats.total}
                        </Text>
                      </VStack>
                    </Card.Body>
                  </Card.Root>
                </WrapItem>
                <WrapItem>
                  <Card.Root bg={cardBg} p={4} minW="200px">
                    <Card.Body>
                      <VStack align="start" gap={2}>
                        <Text fontSize="sm" color={textColor} opacity={0.7}>
                          New Companies
                        </Text>
                        <Text fontSize="2xl" fontWeight="bold" color="red.500">
                          {stats.nonExisting}
                        </Text>
                      </VStack>
                    </Card.Body>
                  </Card.Root>
                </WrapItem>
                <WrapItem>
                  <Card.Root bg={cardBg} p={4} minW="200px">
                    <Card.Body>
                      <VStack align="start" gap={2}>
                        <Text fontSize="sm" color={textColor} opacity={0.7}>
                          Existing Companies
                        </Text>
                        <Text fontSize="2xl" fontWeight="bold" color="green.500">
                          {stats.existing}
                        </Text>
                      </VStack>
                    </Card.Body>
                  </Card.Root>
                </WrapItem>
              </Wrap>
            )}

            {/* Filter and Actions */}
            <Card.Root bg={cardBg}>
              <Card.Body>
                <VStack gap={4}>
                  <Flex justify="space-between" align="center" w="full">
                    <HStack gap={4}>
                      <ButtonComponent
                        variant={showNonExistingOnly ? 'solid' : 'outline'}
                        colorScheme={showNonExistingOnly ? 'red' : 'gray'}
                        onClick={() => setShowNonExistingOnly(!showNonExistingOnly)}
                      >
                        <Filter /> {showNonExistingOnly ? 'Show All' : 'Show New Only'}
                      </ButtonComponent>
                      {/* <ButtonComponent
                        variant={showOnlyWithCoordinates ? 'solid' : 'outline'}
                        colorScheme={showOnlyWithCoordinates ? 'blue' : 'gray'}
                        onClick={() => setShowOnlyWithCoordinates(!showOnlyWithCoordinates)}
                      >
                        <Search /> {showOnlyWithCoordinates ? 'Show All' : 'Show With Coordinates Only'}
                      </ButtonComponent> */}
                      <Text color={textColor} fontSize="sm">
                        Showing {filteredCompanies.length} of {scrapedData.companies.length} companies
                      </Text>
                    </HStack>

                    <HStack gap={2}>
                      <ButtonComponent
                        size="sm"
                        variant="outline"
                        onClick={handleSelectAll}
                        disabled={filteredCompanies.length === 0}
                      >
                        <Check /> Select All
                      </ButtonComponent>
                      <ButtonComponent
                        size="sm"
                        variant="outline"
                        onClick={handleDeselectAll}
                        disabled={selectedCompanies.length === 0}
                      >
                        <X /> Deselect All
                      </ButtonComponent>
                      <ButtonComponent
                        colorScheme="blue"
                        onClick={handleCreateWithGeocoding}
                        disabled={selectedCompanies.length === 0}
                      >
                        <HStack gap={2}>
                          <Plus />
                          <Text>Geocode & Create ({selectedCompanies.length})</Text>
                        </HStack>
                      </ButtonComponent>
                      {/* <ButtonComponent
                        colorScheme="green"
                        onClick={handleCreateWithoutGeocoding}
                        isLoading={bulkCreateMutation.isPending}
                        disabled={selectedCompanies.length === 0}
                      >
                        <HStack gap={2}>
                          <Plus />
                          <Text>
                            {bulkCreateMutation.isPending ? 'Creating...' : `Create Without Geocoding (${selectedCompanies.length})`}
                          </Text>
                        </HStack>
                      </ButtonComponent> */}
                    </HStack>
                  </Flex>
                </VStack>
              </Card.Body>
            </Card.Root>

            {/* Companies Table */}
            <Card.Root bg={cardBg}>
              <Card.Body>
                <CustomTable
                  tableId="vsf-scraping-table"
                  resizable={true}
                  fields={tableFields}
                  items={tableData}
                  header="Scraped Companies"
                  isLoading={false}
                  keyField="mcrNumber"
                  cardLess
                />
              </Card.Body>
            </Card.Root>
          </>
        )}
      </VStack>

      {/* Geocoding Modal */}
      {isGeocodingModalOpen && (
        <VSFGeocodingModal
          isOpen={isGeocodingModalOpen}
          onClose={() => setIsGeocodingModalOpen(false)}
          companies={filteredCompanies.filter((company) => selectedCompanies.includes(company.mcrNumber))}
          onGeocodingComplete={handleGeocodingComplete}
        />
      )}
    </Box>
  );
}
