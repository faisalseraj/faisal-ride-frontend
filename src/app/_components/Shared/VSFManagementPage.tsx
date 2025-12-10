'use client';

import { Box, Button, Card, Flex, HStack, Heading, IconButton, Link, Text, VStack, Wrap, WrapItem } from '@chakra-ui/react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { Edit, ExternalLink, Eye, Trash2 } from 'lucide-react';

import ButtonComponent from '@/components/Buttons/Button';
import CustomInputField from '@/components/Inputs/CustomInputField';
import { CustomTable } from './Table';
import { SimpleSelect } from '@/components/Inputs/SelectInput';
import { VSF } from '@/app/_services/vsf.service';
import { toaster } from '@/components/ui/toaster';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useVSFManagement } from '@/app/_hooks/useVSFManagement';

export function VSFManagementPage() {
  const router = useRouter();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [vsfToDelete, setVsfToDelete] = useState<VSF | null>(null);

  const { filters, setFilters, vsfData, vsfLoading, statsData, deleteMutation } = useVSFManagement();

  // Theme colors
  const bgColor = useColorModeValue('gray.50', 'gray.900');
  const cardBg = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.700', 'gray.300');

  // Table fields
  const tableFields = [
    { key: 'companyName', label: 'Company Name', align: 'left' },
    { key: 'name', label: 'Name', align: 'left' },
    { key: 'mcrNumber', label: 'MCR Number', align: 'left' },
    { key: 'city', label: 'City', align: 'left' },
    { key: 'state', label: 'State', align: 'left' },
    { key: 'zipcode', label: 'Zipcode', align: 'left' },
    { key: 'phone', label: 'Phone', align: 'left' },
    { key: 'status', label: 'Status', align: 'center' },
    { key: 'isActive', label: 'Active', align: 'center' },
  ];

  const handleDeleteVsf = (vsf: VSF) => {
    setVsfToDelete(vsf);
    setIsDeleteOpen(true);
  };

  const confirmDeleteVsf = () => {
    if (vsfToDelete) {
      deleteMutation.mutate(vsfToDelete._id);
      setIsDeleteOpen(false);
      setVsfToDelete(null);
    }
  };

  const onDeleteClose = () => {
    setIsDeleteOpen(false);
    setVsfToDelete(null);
  };

  // Table actions
  const tableActions = (vsf: VSF) => (
    <HStack gap={2}>
      <IconButton
        size="sm"
        variant="ghost"
        onClick={() => {
          toaster.create({
            title: 'View Details',
            description: `Viewing details for ${vsf.companyName}`,
            type: 'info',
          });
        }}
      >
        <Eye />
      </IconButton>
      <IconButton
        size="sm"
        variant="ghost"
        onClick={() => {
          toaster.create({
            title: 'Edit VSF',
            description: `Editing ${vsf.companyName}`,
            type: 'info',
          });
        }}
      >
        <Edit />
      </IconButton>
      <IconButton
        size="sm"
        variant="ghost"
        colorPalette="red"
        onClick={() => handleDeleteVsf(vsf)}
      >
        <Trash2 />
      </IconButton>
    </HStack>
  );

  return (
    <Box bg={bgColor} minH="100vh" p={6}>
      <VStack gap={6} align="stretch">
        {/* Header */}
        <Flex justify="space-between" align="center">
          <VStack align="start" gap={2}>
            <Heading size="lg" color={textColor}>
              VSF Management
            </Heading>
            <Text color={textColor} fontSize="sm">
              Manage Vehicle Storage Facilities and scrape data from TDLR
            </Text>
          </VStack>
          <HStack gap={3}>
            <ButtonComponent
              as={Link}
              href="/vsf-management/scrape"
              prefetch={true}
              // onClick={() => router.push('/vsf-management/scrape')}
              colorScheme="blue"
            >
              <HStack gap={2}>
                <ExternalLink />
                <Text>Advanced Scraping</Text>
              </HStack>
            </ButtonComponent>
          </HStack>
        </Flex>

        {/* Stats Cards */}
        {statsData && (
          <Wrap gap={4}>
            <WrapItem>
              <Card.Root bg={cardBg} p={4} minW="200px">
                <Card.Body>
                  <VStack align="start" gap={2}>
                    <Text fontSize="sm" color={textColor} opacity={0.7}>
                      Total VSFs
                    </Text>
                    <Text fontSize="2xl" fontWeight="bold" color={textColor}>
                      {statsData.activeVSFs}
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
                      Active VSFs
                    </Text>
                    <Text fontSize="2xl" fontWeight="bold" color="green.500">
                      {statsData.activeVSFs}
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
                      Inactive VSFs
                    </Text>
                    <Text fontSize="2xl" fontWeight="bold" color="red.500">
                      {statsData.inactiveVSFs}
                    </Text>
                  </VStack>
                </Card.Body>
              </Card.Root>
            </WrapItem>
          </Wrap>
        )}

        {/* Filters */}
        <Card.Root bg={cardBg}>
          <Card.Body>
            <VStack gap={4}>
              <Heading size="md" color={textColor}>
                Filters
              </Heading>
              <Wrap gap={4} w="full" alignItems={'flex-end'}>
                <WrapItem flex="1" minW="200px">
                  <CustomInputField
                    label="Search"
                    placeholder="Search by company name, MCR number..."
                    value={filters.search || ''}
                    onChange={(e: any) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                  />
                </WrapItem>
                <WrapItem minW="150px">
                  <CustomInputField
                    label="City"
                    placeholder="City"
                    value={filters.city || ''}
                    onChange={(e: any) => setFilters((prev) => ({ ...prev, city: e.target.value }))}
                  />
                </WrapItem>
                <WrapItem minW="150px">
                  <CustomInputField
                    label="State"
                    placeholder="State"
                    value={filters.state || ''}
                    onChange={(e: any) => setFilters((prev) => ({ ...prev, state: e.target.value }))}
                  />
                </WrapItem>
                <WrapItem minW="150px">
                  <CustomInputField
                    label="Zipcode"
                    placeholder="Zipcode"
                    value={filters.zipcode || ''}
                    onChange={(e: any) => setFilters((prev) => ({ ...prev, zipcode: e.target.value }))}
                  />
                </WrapItem>
                <WrapItem minW="150px">
                  <Box w="full">
                    <Text mb={2} fontSize="sm" color={textColor}>
                      Carrier Type
                    </Text>
                    <SimpleSelect
                      defaultValue={filters.carrierType || ''}
                      onChange={(e: any) =>
                        setFilters((prev) => ({ ...prev, carrierType: e.target.value as 'vsf' | 'tow' }))
                      }
                      options={[
                        { value: 'vsf', label: 'VSF' },
                        { value: 'tow', label: 'Tow' },
                      ]}
                    />
                  </Box>
                </WrapItem>
                <WrapItem minW="150px">
                  <Box w="full">
                    <Text mb={2} fontSize="sm" color={textColor}>
                      Status
                    </Text>
                    <SimpleSelect
                      defaultValue={filters.isActive?.toString() || ''}
                      onChange={(e: any) =>
                        setFilters((prev) => ({
                          ...prev,
                          isActive: e.target.value === '' ? undefined : e.target.value === 'true',
                        }))
                      }
                      options={[
                        { value: 'true', label: 'Active' },
                        { value: 'false', label: 'Inactive' },
                      ]}
                    ></SimpleSelect>
                  </Box>
                </WrapItem>
              </Wrap>
            </VStack>
          </Card.Body>
        </Card.Root>

        {/* VSFs Table */}
        <Card.Root bg={cardBg}>
          <Card.Body>
            <CustomTable
              tableId="vsf-management-table"
              resizable={true}
              fields={tableFields}
              items={vsfData?.results || []}
              header="VSFs"
              page={filters.page}
              pageSize={filters.limit}
              count={vsfData?.totalResults}
              isLoading={vsfLoading}
              onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
              onPageSizeChange={(limit) => setFilters((prev) => ({ ...prev, limit, page: 1 }))}
              action={tableActions}
              keyField="_id"
            />
          </Card.Body>
        </Card.Root>
      </VStack>

      {/* Delete Confirmation Dialog */}
      <DialogComponent
        isOpen={isDeleteOpen}
        onOpenChange={onDeleteClose}
        title="Delete VSF"
        size="sm"
      >
        <Text>
          Are you sure you want to delete {vsfToDelete?.companyName}? This action cannot be undone.
        </Text>

        <MainFooter mt={6}>
          <Button onClick={onDeleteClose}>
            Cancel
          </Button>
          <Button colorScheme="red" onClick={confirmDeleteVsf} ml={3}>
            Delete
          </Button>
        </MainFooter>
      </DialogComponent>
    </Box>
  );
}
