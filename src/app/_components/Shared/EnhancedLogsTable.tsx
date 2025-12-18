'use client';

import {
  Badge,
  Box,
  Button,
  Code,
  Flex,
  Grid,
  GridItem,
  HStack,
  IconButton,
  Input,
  Stack,
  Text,
  VStack,
  useDisclosure,
} from '@chakra-ui/react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
// Divider will be replaced with a simple line
import React, { Fragment, useState } from 'react';

import { CustomTable } from './Table';
import InputComponent from '@/components/Inputs/CustomInputField';
import { SimpleSelect } from '@/components/Inputs/SelectInput';
import { call } from '@/app/_services';
import { enhancedLogFields } from '../constants/EnhancedLogFields';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useDebounce } from '@/app/_utils/useDebounced';
import { useQuery } from '@tanstack/react-query';
import { useSelf } from '@/app/_hooks/useSelf';

export default function EnhancedLogsTable() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<any>({});
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);
  const [logDetails, setLogDetails] = useState<any>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const { self } = useSelf();
  const { open: isOpen, onOpen, onClose } = useDisclosure();

  // Theme-aware colors
  const filterBg = useColorModeValue('gray.50', 'gray.800');
  const filterTextColor = useColorModeValue('gray.700', 'gray.300');
  const cardBg = useColorModeValue('white', 'gray.700');
  const textColor = useColorModeValue('gray.900', 'gray.100');
  const subTextColor = useColorModeValue('gray.600', 'gray.400');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const headerBg = useColorModeValue('gray.50', 'gray.600');
  const hoverBg = useColorModeValue('gray.100', 'gray.500');

  const handlePageChange = (page: number) => setPage(page);
  const handleLimitChange = (limit: number) => setLimit(limit);

  // Debounced search
  const debouncedSearch = useDebounce(search, 500);

  // Function to open log details
  const openLogDetails = async (logId: string) => {
    try {
      setSelectedLogId(logId);
      setLogDetails(null); // Clear previous details while loading
      setIsLoadingDetails(true);
      onOpen(); // Open modal immediately to show loading state

      const response = await call({
        path: `v1/enhanced-logs/${logId}/details`,
        method: 'GET',
      });
      setLogDetails(response);
    } catch (error) {
      console.error('Error fetching log details:', error);
      setSelectedLogId(null);
      setLogDetails(null);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  // Function to close log details and clear selection
  const closeLogDetails = () => {
    setSelectedLogId(null);
    setLogDetails(null);
    setIsLoadingDetails(false);
    onClose();
  };

  // Set up global function for the table
  React.useEffect(() => {
    (window as any).openLogDetails = openLogDetails;
    return () => {
      delete (window as any).openLogDetails;
    };
  }, [openLogDetails]);

  const {
    data: dataFromAPI,
    isLoading,
    refetch,
    error,
  } = useQuery({
    queryKey: ['enhanced logs', page, limit, filter, debouncedSearch],
    queryFn: async () => {
      const data = await call({
        path: 'v1/logs',
        method: 'GET',
        query: {
          page: page.toString(),
          limit: limit.toString(),
          ...filter,
          ...(debouncedSearch ? { search: encodeURIComponent(debouncedSearch) } : {}),
        },
      });
      return data;
    },
  });

  // Get the selected log from current data for context
  const selectedLog = selectedLogId ? (dataFromAPI as any)?.data?.find((log: any) => log._id === selectedLogId) : null;

  const filterOptions = {
    categories: [
      { value: '', label: 'All Categories' },
      { value: 'tow_request', label: 'Tow Request' },
      { value: 'chat', label: 'Chat' },
      { value: 'parking', label: 'Parking' },
      { value: 'apartment', label: 'Apartment' },
      { value: 'user_management', label: 'User Management' },
      { value: 'system', label: 'System' },
      { value: 'security', label: 'Security' },
      { value: 'payment', label: 'Payment' },
      { value: 'checkout_verification', label: 'Checkout Verification' },
      { value: 'checkout_completion', label: 'Checkout Completion' },
      { value: 'payment_success', label: 'Payment Success' },
      { value: 'payment_failure', label: 'Payment Failure' },
      { value: 'subscription_cancellation', label: 'Subscription Cancellation' },
      { value: 'subscription_update', label: 'Subscription Update' },
      { value: 'webhook_processing', label: 'Webhook Processing' },
      { value: 'general', label: 'General' },
    ],
    eventTypes: [
      { value: '', label: 'All Event Types' },
      { value: 'admin', label: 'Admin' },
      { value: 'apartment-complex-owner', label: 'Apartment Complex Owner' },
      { value: 'apartment-complex-manager', label: 'Apartment Complex Manager' },
      { value: 'apartment-complex-employee', label: 'Apartment Complex Employee' },
      { value: 'tow-company-owner', label: 'Tow Company Owner' },
      { value: 'tow-company-manager', label: 'Tow Company Manager' },
      { value: 'tow-company-employee', label: 'Tow Company Employee' },
      { value: 'renter', label: 'Renter' },
      { value: 'external', label: 'External' },
    ],
    priorities: [
      { value: '', label: 'All Priorities' },
      { value: 'low', label: 'Low' },
      { value: 'medium', label: 'Medium' },
      { value: 'high', label: 'High' },
      { value: 'urgent', label: 'Urgent' },
    ],
    statuses: [
      { value: '', label: 'All Statuses' },
      { value: 'LOGIN_SUCCESS', label: 'Login Success' },
      { value: 'INCORRECT_PASSWORD_OR_EMAIL', label: 'Incorrect Password/Email' },
      { value: 'INCORRECT_OTP', label: 'Incorrect OTP' },
      { value: 'NA', label: 'N/A' },
    ],
    eventEnums: [
      { value: '', label: 'All Event Enums' },
      { value: 'UE', label: 'User Events' },
      { value: 'MaE', label: 'Management Events' },
      { value: 'AE', label: 'Admin Events' },
      { value: 'FE', label: 'Feature Events' },
      { value: 'UME', label: 'User Management Events' },
      { value: 'CE', label: 'Chat Events' },
      { value: 'ComE', label: 'Communication Events' },
      { value: 'SSE', label: 'System Security Events' },
      { value: 'LE', label: 'Link Events' },
      { value: 'GPTE', label: 'GPT Events' },
      { value: 'ACE', label: 'Apartment Complex Events' },
      { value: 'TWE', label: 'Tow Request Events' },
      { value: 'PBE', label: 'Parking Booking Events' },
      { value: 'SE', label: 'Socket Events' },
      { value: 'STE', label: 'Stripe Events' },
    ],
  };

  // Filter component following companies table pattern
  const LogFilter = () => (
    <Box p={4} bg={filterBg} borderRadius="md" mb={4}>
      <Grid templateColumns={{ base: '1fr', md: 'repeat(3, 1fr)', lg: 'repeat(4, 1fr)' }} gap={4}>
        <GridItem>
          <Text mb={2} fontSize="sm" fontWeight="medium" color={filterTextColor}>
            Search
          </Text>
          <InputComponent
            label=""
            placeholder="Search logs..."
            value={search}
            onChange={(e: any) => setSearch(e.target.value)}
          />
        </GridItem>
        <GridItem>
          <Text mb={2} fontSize="sm" fontWeight="medium" color={filterTextColor}>
            Category
          </Text>
          <SimpleSelect
            options={filterOptions.categories}
            onChange={(option: any) => setFilter({ ...filter, category: option.value })}
            defaultValue={{
              value: filter.category || '',
              label: filterOptions.categories.find((c) => c.value === filter.category)?.label || 'All Categories',
            }}
          />
        </GridItem>
        <GridItem>
          <Text mb={2} fontSize="sm" fontWeight="medium" color={filterTextColor}>
            Event Type
          </Text>
          <SimpleSelect
            options={filterOptions.eventTypes}
            onChange={(option: any) => setFilter({ ...filter, eventType: option.value })}
            defaultValue={{
              value: filter.eventType || '',
              label: filterOptions.eventTypes.find((e) => e.value === filter.eventType)?.label || 'All Event Types',
            }}
          />
        </GridItem>
        <GridItem>
          <Text mb={2} fontSize="sm" fontWeight="medium" color={filterTextColor}>
            Priority
          </Text>
          <SimpleSelect
            options={filterOptions.priorities}
            onChange={(option: any) => setFilter({ ...filter, priority: option.value })}
            defaultValue={{
              value: filter.priority || '',
              label: filterOptions.priorities.find((p) => p.value === filter.priority)?.label || 'All Priorities',
            }}
          />
        </GridItem>
        <GridItem>
          <Text mb={2} fontSize="sm" fontWeight="medium" color={filterTextColor}>
            Status
          </Text>
          <SimpleSelect
            options={filterOptions.statuses}
            onChange={(option: any) => setFilter({ ...filter, status: option.value })}
            defaultValue={{
              value: filter.status || '',
              label: filterOptions.statuses.find((s) => s.value === filter.status)?.label || 'All Statuses',
            }}
          />
        </GridItem>
        <GridItem>
          <Text mb={2} fontSize="sm" fontWeight="medium" color={filterTextColor}>
            Event Enum
          </Text>
          <SimpleSelect
            options={filterOptions.eventEnums}
            onChange={(option: any) => setFilter({ ...filter, eventEnum: option.value })}
            defaultValue={{
              value: filter.eventEnum || '',
              label: filterOptions.eventEnums.find((e) => e.value === filter.eventEnum)?.label || 'All Event Enums',
            }}
          />
        </GridItem>
        <GridItem colSpan={{ base: 1, md: 2, lg: 2 }}>
          <Text mb={2} fontSize="sm" fontWeight="medium" color={filterTextColor}>
            Actions
          </Text>
          <HStack>
            <Button
              size="sm"
              onClick={() => {
                setSearch('');
                setFilter({});
                setPage(1);
              }}
            >
              Clear Filters
            </Button>
            <Button size="sm" colorPalette="blue" onClick={() => refetch()}>
              Refresh
            </Button>
          </HStack>
        </GridItem>
      </Grid>
    </Box>
  );

  // Simple collapsible component for detailed log information
  const LogDetailsAccordion = ({ logItem }: { logItem: any }) => {
    return (
      <Box bg={cardBg} borderRadius="md" border="1px solid" borderColor={borderColor} overflow="hidden">
        {/* Content - Always visible with scroll */}
        <Box p={4} maxH="60vh" overflowY="auto" pr={2}>
          <Stack gap={6} align="stretch">
            {/* Metadata and Additional Information Only */}
            {logItem.metadata && Object.keys(logItem.metadata).length > 0 && (
              <Box>
                <Text fontSize="md" fontWeight="bold" color={textColor} mb={3}>
                  Event Metadata
                </Text>
                <Grid
                  templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)', xl: 'repeat(4, 1fr)' }}
                  gap={3}
                  mb={4}
                >
                  {logItem.metadata.priority && (
                    <GridItem>
                      <Text fontSize="sm" fontWeight="medium" color={subTextColor}>
                        Priority
                      </Text>
                      <Badge
                        colorPalette={
                          logItem.metadata.priority === 'high' || logItem.metadata.priority === 'critical'
                            ? 'red'
                            : logItem.metadata.priority === 'medium'
                            ? 'orange'
                            : 'green'
                        }
                      >
                        {logItem.metadata.priority}
                      </Badge>
                    </GridItem>
                  )}
                  {logItem.metadata.category && (
                    <GridItem>
                      <Text fontSize="sm" fontWeight="medium" color={subTextColor}>
                        Category
                      </Text>
                      <Badge colorPalette="cyan">{logItem.metadata.category}</Badge>
                    </GridItem>
                  )}
                  {logItem.metadata.action && (
                    <GridItem>
                      <Text fontSize="sm" fontWeight="medium" color={subTextColor}>
                        Action
                      </Text>
                      <Badge colorPalette="purple">{logItem.metadata.action}</Badge>
                    </GridItem>
                  )}
                  {logItem.metadata.version && (
                    <GridItem>
                      <Text fontSize="sm" fontWeight="medium" color={subTextColor}>
                        Version
                      </Text>
                      <Text color={textColor}>{logItem.metadata.version}</Text>
                    </GridItem>
                  )}
                </Grid>

                {/* Full Metadata JSON */}
                <Box>
                  <Text fontSize="sm" fontWeight="medium" color={subTextColor} mb={2}>
                    Full Metadata
                  </Text>
                  <Code p={4} borderRadius="md" whiteSpace="pre-wrap" fontSize="xs" maxH="200px" overflow="auto">
                    {JSON.stringify(logItem.metadata, null, 2)}
                  </Code>
                </Box>
              </Box>
            )}

            {/* Stripe Webhook Information */}
            {logItem.eventEnum === 'STE' && logItem.enhancedMetadata && (
              <Box>
                <Text fontSize="md" fontWeight="bold" color={textColor} mb={3}>
                  Stripe Webhook Information
                </Text>
                <Grid
                  templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)', xl: 'repeat(4, 1fr)' }}
                  gap={3}
                >
                  {logItem.enhancedMetadata.requestId && (
                    <GridItem>
                      <Text fontSize="sm" fontWeight="medium" color={subTextColor}>
                        Request ID
                      </Text>
                      <Code fontSize="xs">{logItem.enhancedMetadata.requestId}</Code>
                    </GridItem>
                  )}
                  {logItem.enhancedMetadata.eventId && (
                    <GridItem>
                      <Text fontSize="sm" fontWeight="medium" color={subTextColor}>
                        Stripe Event ID
                      </Text>
                      <Code fontSize="xs">{logItem.enhancedMetadata.eventId}</Code>
                    </GridItem>
                  )}
                  {logItem.enhancedMetadata.eventType && (
                    <GridItem>
                      <Text fontSize="sm" fontWeight="medium" color={subTextColor}>
                        Event Type
                      </Text>
                      <Badge colorPalette="blue" fontSize="xs">
                        {logItem.enhancedMetadata.eventType}
                      </Badge>
                    </GridItem>
                  )}
                  {logItem.enhancedMetadata.livemode !== undefined && (
                    <GridItem>
                      <Text fontSize="sm" fontWeight="medium" color={subTextColor}>
                        Live Mode
                      </Text>
                      <Badge colorPalette={logItem.enhancedMetadata.livemode ? 'red' : 'green'} fontSize="xs">
                        {logItem.enhancedMetadata.livemode ? 'Live' : 'Test'}
                      </Badge>
                    </GridItem>
                  )}
                  {logItem.enhancedMetadata.created && (
                    <GridItem>
                      <Text fontSize="sm" fontWeight="medium" color={subTextColor}>
                        Stripe Created
                      </Text>
                      <Text color={textColor} fontSize="xs">
                        {new Date(logItem.enhancedMetadata.created * 1000).toLocaleString()}
                      </Text>
                    </GridItem>
                  )}
                  {logItem.enhancedMetadata.processingTimeMs && (
                    <GridItem>
                      <Text fontSize="sm" fontWeight="medium" color={subTextColor}>
                        Processing Time
                      </Text>
                      <Text color={textColor}>{logItem.enhancedMetadata.processingTimeMs}ms</Text>
                    </GridItem>
                  )}
                  {logItem.enhancedMetadata.category && (
                    <GridItem>
                      <Text fontSize="sm" fontWeight="medium" color={subTextColor}>
                        Category
                      </Text>
                      <Badge colorPalette="cyan" fontSize="xs">
                        {logItem.enhancedMetadata.category}
                      </Badge>
                    </GridItem>
                  )}
                  {logItem.enhancedMetadata.action && (
                    <GridItem>
                      <Text fontSize="sm" fontWeight="medium" color={subTextColor}>
                        Action
                      </Text>
                      <Badge colorPalette="purple" fontSize="xs">
                        {logItem.enhancedMetadata.action}
                      </Badge>
                    </GridItem>
                  )}
                  {logItem.enhancedMetadata.priority && (
                    <GridItem>
                      <Text fontSize="sm" fontWeight="medium" color={subTextColor}>
                        Priority
                      </Text>
                      <Badge
                        colorPalette={
                          logItem.enhancedMetadata.priority === 'high' || logItem.enhancedMetadata.priority === 'critical'
                            ? 'red'
                            : logItem.enhancedMetadata.priority === 'medium'
                            ? 'orange'
                            : 'green'
                        }
                        fontSize="xs"
                      >
                        {logItem.enhancedMetadata.priority}
                      </Badge>
                    </GridItem>
                  )}
                  {logItem.enhancedMetadata.errorType && (
                    <GridItem>
                      <Text fontSize="sm" fontWeight="medium" color={subTextColor}>
                        Error Type
                      </Text>
                      <Badge colorPalette="red" fontSize="xs">
                        {logItem.enhancedMetadata.errorType}
                      </Badge>
                    </GridItem>
                  )}
                  {logItem.enhancedMetadata.version && (
                    <GridItem>
                      <Text fontSize="sm" fontWeight="medium" color={subTextColor}>
                        Version
                      </Text>
                      <Text color={textColor} fontSize="xs">
                        {logItem.enhancedMetadata.version}
                      </Text>
                    </GridItem>
                  )}
                  {logItem.enhancedMetadata.timestamp && (
                    <GridItem>
                      <Text fontSize="sm" fontWeight="medium" color={subTextColor}>
                        Timestamp
                      </Text>
                      <Text color={textColor} fontSize="xs">
                        {new Date(logItem.enhancedMetadata.timestamp).toLocaleString()}
                      </Text>
                    </GridItem>
                  )}
                  {logItem.enhancedMetadata.error && (
                    <GridItem colSpan={{ base: 1, sm: 2, lg: 3, xl: 4 }}>
                      <Text fontSize="sm" fontWeight="medium" color={subTextColor}>
                        Error Details
                      </Text>
                      <Code
                        p={2}
                        borderRadius="md"
                        whiteSpace="pre-wrap"
                        fontSize="xs"
                        maxH="150px"
                        overflow="auto"
                        colorPalette="red"
                      >
                        {logItem.enhancedMetadata.error}
                      </Code>
                    </GridItem>
                  )}
                </Grid>
              </Box>
            )}

            {/* Additional System Information not shown in table */}
            <Box>
              <Text fontSize="md" fontWeight="bold" color={textColor} mb={3}>
                Additional System Information
              </Text>
              <Grid templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }} gap={3}>
                <GridItem>
                  <Text fontSize="sm" fontWeight="medium" color={subTextColor}>
                    Owner ID
                  </Text>
                  <Text color={textColor}>{logItem.ownerId || 'N/A'}</Text>
                </GridItem>
                <GridItem>
                  <Text fontSize="sm" fontWeight="medium" color={subTextColor}>
                    User Agent
                  </Text>
                  <Text color={textColor} fontSize="xs" wordBreak="break-all">
                    {logItem.userAgent || 'N/A'}
                  </Text>
                </GridItem>
                <GridItem>
                  <Text fontSize="sm" fontWeight="medium" color={subTextColor}>
                    Session ID
                  </Text>
                  <Text color={textColor}>{logItem.sessionId || 'N/A'}</Text>
                </GridItem>
              </Grid>
            </Box>

            {/* Affected User Information */}
            {logItem.affectedUser && (
              <Box>
                <Text fontSize="md" fontWeight="bold" color={textColor} mb={3}>
                  Affected User
                </Text>
                <Text fontSize="sm" color={subTextColor}>
                  Affected User ID: {logItem.affectedUser}
                </Text>
              </Box>
            )}

            {/* Error Details if available */}
            {logItem.errorDetails && (
              <Box>
                <Text fontSize="md" fontWeight="bold" color={textColor} mb={3}>
                  Error Details
                </Text>
                <Code
                  p={4}
                  borderRadius="md"
                  whiteSpace="pre-wrap"
                  fontSize="xs"
                  maxH="200px"
                  overflow="auto"
                  colorPalette="red"
                >
                  {JSON.stringify(logItem.errorDetails, null, 2)}
                </Code>
              </Box>
            )}

            {/* Request/Response Data if available */}
            {(logItem.requestData || logItem.responseData) && (
              <Box>
                <Text fontSize="md" fontWeight="bold" color={textColor} mb={3}>
                  Request/Response Data
                </Text>
                {logItem.requestData && (
                  <Box mb={4}>
                    <Text fontSize="sm" fontWeight="medium" color={subTextColor} mb={2}>
                      Request Data
                    </Text>
                    <Code p={4} borderRadius="md" whiteSpace="pre-wrap" fontSize="xs" maxH="200px" overflow="auto">
                      {JSON.stringify(logItem.requestData, null, 2)}
                    </Code>
                  </Box>
                )}
                {logItem.responseData && (
                  <Box>
                    <Text fontSize="sm" fontWeight="medium" color={subTextColor} mb={2}>
                      Response Data
                    </Text>
                    <Code p={4} borderRadius="md" whiteSpace="pre-wrap" fontSize="xs" maxH="200px" overflow="auto">
                      {JSON.stringify(logItem.responseData, null, 2)}
                    </Code>
                  </Box>
                )}
              </Box>
            )}
          </Stack>
        </Box>
      </Box>
    );
  };

  if (error) {
    return (
      <Box p={4} bg="red.50" borderRadius="md" border="1px solid" borderColor="red.200">
        <HStack>
          <Text color="red.600" fontWeight="bold">
            Error loading logs!
          </Text>
          <Text color="red.600">There was an error loading the enhanced logs. Please try again.</Text>
        </HStack>
      </Box>
    );
  }

  return (
    <Fragment>
      <CustomTable
        keyField="id"
        tableId="enhanced-logs-table"
        resizable={true}
        fields={enhancedLogFields()[0].fields}
        items={(dataFromAPI as any)?.results ?? []}
        page={page}
        pageSize={limit}
        count={(dataFromAPI as any)?.totalResults || 0}
        onPageChange={handlePageChange}
        isLoading={isLoading}
        onPageSizeChange={handleLimitChange}
        filters={LogFilter}
        renderAccordion={(logItem: any) => <LogDetailsAccordion logItem={logItem} />}
        accordionText="View Details"
        openAllAccordion={false}
        header="Logs"
        subHeader="Comprehensive system activity logs with advanced filtering and detailed accordion view"
      />

      {/* Log Details Dialog */}
      <DialogComponent
        isOpen={isOpen}
        onOpenChange={closeLogDetails}
        title={`Log Details${selectedLogId ? ` - ${selectedLogId}` : ''}${selectedLog ? ` (${selectedLog.event})` : ''}`}
        size="xl"
      >
        {isLoadingDetails ? (
          <VStack gap={4} align="center" py={8}>
            <Text>Loading log details...</Text>
            <Text fontSize="sm" color={subTextColor}>
              Fetching details for log ID: {selectedLogId}
            </Text>
          </VStack>
        ) : logDetails ? (
          <Box maxH="70vh" overflowY="auto" pr={2}>
            <VStack gap={4} align="stretch">
              {/* Basic Information */}
              <Box>
                <Text fontSize="lg" fontWeight="bold" mb={2}>
                  Basic Information
                </Text>
                <Grid templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }} gap={3}>
                  <GridItem>
                    <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                      Log ID
                    </Text>
                    <Code fontSize="xs">{logDetails._id || selectedLogId}</Code>
                  </GridItem>
                  <GridItem>
                    <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                      Event
                    </Text>
                    <Text fontSize="sm">{logDetails.event}</Text>
                  </GridItem>
                  <GridItem>
                    <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                      Status
                    </Text>
                    <Badge colorPalette={logDetails.status === 'LOGIN_SUCCESS' ? 'green' : 'red'} fontSize="xs">
                      {logDetails.status?.replace(/_/g, ' ')}
                    </Badge>
                  </GridItem>
                  <GridItem>
                    <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                      Priority
                    </Text>
                    <Badge
                      colorPalette={
                        logDetails.eventDetails?.priority === 'high' || logDetails.eventDetails?.priority === 'critical'
                          ? 'red'
                          : logDetails.eventDetails?.priority === 'medium'
                          ? 'orange'
                          : 'green'
                      }
                      fontSize="xs"
                    >
                      {logDetails.eventDetails?.priority || 'medium'}
                    </Badge>
                  </GridItem>
                  <GridItem>
                    <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                      Date
                    </Text>
                    <Text fontSize="sm">{logDetails.formattedDate}</Text>
                  </GridItem>
                </Grid>
              </Box>

              <Box h="1px" bg="gray.200" my={2} />

              {/* User Information */}
              {logDetails.userInfo && (
                <Box>
                  <Text fontSize="lg" fontWeight="bold" mb={2}>
                    User Information
                  </Text>
                  <Grid templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }} gap={3}>
                    <GridItem>
                      <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                        Name
                      </Text>
                      <Text fontSize="sm">{logDetails.userInfo.name}</Text>
                    </GridItem>
                    <GridItem>
                      <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                        Email
                      </Text>
                      <Text fontSize="sm">{logDetails.userInfo.email}</Text>
                    </GridItem>
                    <GridItem>
                      <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                        User Type
                      </Text>
                      <Badge colorPalette="blue" fontSize="xs">
                        {logDetails.userInfo.userType}
                      </Badge>
                    </GridItem>
                    <GridItem>
                      <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                        Phone
                      </Text>
                      <Text fontSize="sm">{logDetails.userInfo.phoneNumber || 'N/A'}</Text>
                    </GridItem>
                  </Grid>
                </Box>
              )}

              {/* Affected User Information */}
              {logDetails.affectedUserInfo && (
                <>
                  <Box h="1px" bg="gray.200" my={2} />
                  <Box>
                    <Text fontSize="lg" fontWeight="bold" mb={2}>
                      Affected User
                    </Text>
                    <Grid templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }} gap={3}>
                      <GridItem>
                        <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                          Name
                        </Text>
                        <Text fontSize="sm">{logDetails.affectedUserInfo.name}</Text>
                      </GridItem>
                      <GridItem>
                        <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                          Email
                        </Text>
                        <Text fontSize="sm">{logDetails.affectedUserInfo.email}</Text>
                      </GridItem>
                      <GridItem>
                        <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                          User Type
                        </Text>
                        <Badge colorPalette="purple" fontSize="xs">
                          {logDetails.affectedUserInfo.userType}
                        </Badge>
                      </GridItem>
                    </Grid>
                  </Box>
                </>
              )}

              <Box h="1px" bg="gray.200" my={2} />

              {/* System Information */}
              <Box>
                <Text fontSize="lg" fontWeight="bold" mb={2}>
                  System Information
                </Text>
                <Grid templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }} gap={3}>
                  <GridItem>
                    <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                      IP Address
                    </Text>
                    <Text fontSize="sm">{logDetails.systemInfo?.ipAddress || 'N/A'}</Text>
                  </GridItem>
                  <GridItem>
                    <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                      Country
                    </Text>
                    <Text fontSize="sm">{logDetails.systemInfo?.country || 'N/A'}</Text>
                  </GridItem>
                  <GridItem>
                    <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                      Site ID
                    </Text>
                    <Text fontSize="sm">{logDetails.systemInfo?.siteId || 'N/A'}</Text>
                  </GridItem>
                </Grid>
              </Box>

              <Box h="1px" bg="gray.200" my={2} />

              {/* Event Details */}
              <Box>
                <Text fontSize="lg" fontWeight="bold" mb={2}>
                  Event Details
                </Text>
                <Grid templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }} gap={3}>
                  <GridItem>
                    <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                      Category
                    </Text>
                    <Badge colorPalette="cyan" fontSize="xs">
                      {logDetails.eventDetails?.category || 'general'}
                    </Badge>
                  </GridItem>
                  <GridItem>
                    <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                      Action
                    </Text>
                    <Badge colorPalette="purple" fontSize="xs">
                      {logDetails.eventDetails?.action || 'unknown'}
                    </Badge>
                  </GridItem>
                  <GridItem>
                    <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                      Event Type
                    </Text>
                    <Text fontSize="sm">{logDetails.eventDetails?.eventType || 'N/A'}</Text>
                  </GridItem>
                  <GridItem>
                    <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                      Event Enum
                    </Text>
                    <Text fontSize="sm">{logDetails.eventDetails?.eventEnum || 'N/A'}</Text>
                  </GridItem>
                </Grid>
              </Box>

              {/* Stripe Webhook Details */}
              {logDetails.eventEnum === 'STE' && logDetails.metadata && (
                <>
                  <Box h="1px" bg="gray.200" my={2} />
                  <Box>
                    <Text fontSize="lg" fontWeight="bold" mb={2}>
                      Stripe Webhook Details
                    </Text>
                    <Grid
                      templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)', xl: 'repeat(4, 1fr)' }}
                      gap={3}
                    >
                      {logDetails.metadata.requestId && (
                        <GridItem>
                          <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                            Request ID
                          </Text>
                          <Code fontSize="xs">{logDetails.metadata.requestId}</Code>
                        </GridItem>
                      )}
                      {logDetails.metadata.eventId && (
                        <GridItem>
                          <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                            Stripe Event ID
                          </Text>
                          <Code fontSize="xs">{logDetails.metadata.eventId}</Code>
                        </GridItem>
                      )}
                      {logDetails.metadata.eventType && (
                        <GridItem>
                          <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                            Event Type
                          </Text>
                          <Badge colorPalette="blue" fontSize="xs">
                            {logDetails.metadata.eventType}
                          </Badge>
                        </GridItem>
                      )}
                      {logDetails.metadata.livemode !== undefined && (
                        <GridItem>
                          <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                            Live Mode
                          </Text>
                          <Badge colorPalette={logDetails.metadata.livemode ? 'red' : 'green'} fontSize="xs">
                            {logDetails.metadata.livemode ? 'Live' : 'Test'}
                          </Badge>
                        </GridItem>
                      )}
                      {logDetails.metadata.created && (
                        <GridItem>
                          <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                            Stripe Created
                          </Text>
                          <Text fontSize="sm">{new Date(logDetails.metadata.created * 1000).toLocaleString()}</Text>
                        </GridItem>
                      )}
                      {logDetails.metadata.processingTimeMs && (
                        <GridItem>
                          <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                            Processing Time
                          </Text>
                          <Text fontSize="sm">{logDetails.metadata.processingTimeMs}ms</Text>
                        </GridItem>
                      )}
                      {logDetails.metadata.category && (
                        <GridItem>
                          <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                            Category
                          </Text>
                          <Badge colorPalette="cyan" fontSize="xs">
                            {logDetails.metadata.category}
                          </Badge>
                        </GridItem>
                      )}
                      {logDetails.metadata.action && (
                        <GridItem>
                          <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                            Action
                          </Text>
                          <Badge colorPalette="purple" fontSize="xs">
                            {logDetails.metadata.action}
                          </Badge>
                        </GridItem>
                      )}
                      {logDetails.metadata.priority && (
                        <GridItem>
                          <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                            Priority
                          </Text>
                          <Badge
                            colorPalette={
                              logDetails.metadata.priority === 'high' || logDetails.metadata.priority === 'critical'
                                ? 'red'
                                : logDetails.metadata.priority === 'medium'
                                ? 'orange'
                                : 'green'
                            }
                            fontSize="xs"
                          >
                            {logDetails.metadata.priority}
                          </Badge>
                        </GridItem>
                      )}
                      {logDetails.metadata.errorType && (
                        <GridItem>
                          <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                            Error Type
                          </Text>
                          <Badge colorPalette="red" fontSize="xs">
                            {logDetails.metadata.errorType}
                          </Badge>
                        </GridItem>
                      )}
                      {logDetails.metadata.version && (
                        <GridItem>
                          <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                            Version
                          </Text>
                          <Text fontSize="sm">{logDetails.metadata.version}</Text>
                        </GridItem>
                      )}
                      {logDetails.metadata.timestamp && (
                        <GridItem>
                          <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                            Timestamp
                          </Text>
                          <Text fontSize="sm">{new Date(logDetails.metadata.timestamp).toLocaleString()}</Text>
                        </GridItem>
                      )}
                      {logDetails.metadata.signature && (
                        <GridItem>
                          <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                            Signature
                          </Text>
                          <Code fontSize="xs">{logDetails.metadata.signature}</Code>
                        </GridItem>
                      )}
                      {logDetails.metadata.bodyLength && (
                        <GridItem>
                          <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                            Body Length
                          </Text>
                          <Text fontSize="sm">{logDetails.metadata.bodyLength} bytes</Text>
                        </GridItem>
                      )}
                      {logDetails.metadata.userAgent && (
                        <GridItem>
                          <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                            User Agent
                          </Text>
                          <Text fontSize="xs" wordBreak="break-all">
                            {logDetails.metadata.userAgent}
                          </Text>
                        </GridItem>
                      )}
                      {logDetails.metadata.ipAddress && (
                        <GridItem>
                          <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                            IP Address
                          </Text>
                          <Text fontSize="sm">{logDetails.metadata.ipAddress}</Text>
                        </GridItem>
                      )}
                      {logDetails.metadata.contentType && (
                        <GridItem>
                          <Text fontWeight="medium" fontSize="sm" color={subTextColor}>
                            Content Type
                          </Text>
                          <Text fontSize="sm">{logDetails.metadata.contentType}</Text>
                        </GridItem>
                      )}
                      {logDetails.metadata.error && (
                        <GridItem colSpan={{ base: 1, sm: 2, lg: 3, xl: 4 }}>
                          <Text fontWeight="medium" fontSize="sm" color={subTextColor} mb={2}>
                            Error Details
                          </Text>
                          <Code
                            p={3}
                            borderRadius="md"
                            whiteSpace="pre-wrap"
                            fontSize="xs"
                            maxH="150px"
                            overflow="auto"
                            colorPalette="red"
                          >
                            {logDetails.metadata.error}
                          </Code>
                        </GridItem>
                      )}
                    </Grid>
                  </Box>
                </>
              )}

              {/* Metadata */}
              {logDetails.metadata && Object.keys(logDetails.metadata).length > 0 && (
                <>
                  <Box h="1px" bg="gray.200" my={2} />
                  <Box>
                    <Text fontSize="lg" fontWeight="bold" mb={2}>
                      Additional Metadata
                    </Text>
                    <Code p={4} borderRadius="md" whiteSpace="pre-wrap" maxH="200px" overflow="auto">
                      {JSON.stringify(logDetails.metadata, null, 2)}
                    </Code>
                  </Box>
                </>
              )}
            </VStack>
          </Box>
        ) : (
          <VStack gap={4} align="center" py={8}>
            <Text fontSize="lg" fontWeight="bold" color={textColor}>
              No Log Details Available
            </Text>
            <Text fontSize="sm" color={subTextColor}>
              {selectedLogId ? `Unable to load details for log ID: ${selectedLogId}` : 'No log selected'}
            </Text>
          </VStack>
        )}

        <MainFooter mt={6}>
          <HStack gap={3} justify="space-between" w="full">
            <HStack gap={3}>
              <Button variant="ghost" onClick={closeLogDetails}>
                Close
              </Button>
            </HStack>
            {selectedLogId && (
              <VStack align="end" gap={1}>
                <Text fontSize="sm" color={subTextColor}>
                  Selected Log ID: {selectedLogId}
                </Text>
                {selectedLog && (
                  <Text fontSize="xs" color={subTextColor}>
                    Event: {selectedLog.event} | Status: {selectedLog.status}
                  </Text>
                )}
              </VStack>
            )}
          </HStack>
        </MainFooter>
      </DialogComponent>
    </Fragment>
  );
}
