'use client';

import { Badge, Box, HStack, IconButton, Spacer, Text, useBreakpointValue } from '@chakra-ui/react';
import { Edit, Eye, FileText, MapPin, Send } from 'lucide-react';
import {
  ITowRequest,
  followUpTowRequest,
  getTowRequestCountAndLimit,
  queryTowRequests,
} from '@/app/_services/tow-requests.service';
import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import ButtonComponent from '@/components/Buttons/Button';
import { ConfirmationDialog } from './Confirmation';
import { CustomTable } from './Table';
import Link from 'next/link';
import { SearchExistingUsers } from './SearchAnyUserInTheSystem';
import SentTowInvitesPopup from './SentTowInvitesPopup';
import { SimpleSelect } from '@/components/Inputs/SelectInput';
import { SubscriptionRequiredModal } from '../SubscriptionRequiredModal';
import { TowRequestDetails } from './TowRequestDetails';
import { TowRequestLimitReachedModal } from './TowRequestLimitReachedModal';
import { getCompanySubscription } from '@/app/_services/subscriptions.service';
import { motion } from 'framer-motion';
import { routes } from '@/app/_routes/routes';
import { toaster } from '@/components/ui/toaster';
import { towRequests } from '../constants/TableFields';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useDebounce } from '@/app/_utils/useDebounced';
import { useRouter } from 'next/navigation';
import { useSearchParams } from 'next/navigation';
import { useSelf } from '@/app/_hooks/useSelf';
import { useSubscriptionStatus } from '@/app/_hooks/useSubscriptionStatus';

export const statusConfig: Record<
  string,
  { label: string; color: string; chakraStatus: 'info' | 'warning' | 'success' | 'error' }
> = {
  ALL: { label: 'ALL', color: 'gray', chakraStatus: 'warning' }, // orange.300
  PENDING_PSP_APPROVAL: { label: 'Pending PSP Approval', color: '#f68355ff', chakraStatus: 'warning' }, // orange.300
  PENDING_ASSIGNMENT: { label: 'Pending Assignment', color: 'red', chakraStatus: 'warning' }, // orange.300
  ASSIGNED: { label: 'Assigned', color: '#3182CE', chakraStatus: 'info' }, // blue.600
  IN_PROGRESS: { label: 'In Progress', color: '#D69E2E', chakraStatus: 'warning' }, // yellow.600
  ACCEPTED: { label: 'Waiting', color: '#805AD5', chakraStatus: 'info' }, // purple.500
  COMPLETED: { label: 'Completed', color: '#38A169', chakraStatus: 'success' }, // green.500
  CANCELLED: { label: 'Cancelled', color: '#E53E3E', chakraStatus: 'error' }, // red.500
};

const getRowStyling = (item: ITowRequest) => {
  const status = statusConfig[item.status];
  if (status) {
    return { borderLeft: `3px solid ${status.color}` };
  }
  return { borderLeft: 'none' };
};

export function TowRequestsTable() {
  const [page, setPage] = useState(1);
  const [showNewCreation, setNewCreation] = useState(false);
  const [isLimitReachedModalOpen, setIsLimitReachedModalOpen] = useState(false);
  const [isSubscriptionRequiredModalOpen, setIsSubscriptionRequiredModalOpen] = useState(false);
  const [isSentInvitesOpen, setIsSentInvitesOpen] = useState(false);
  const { self } = useSelf();
  const { hasActiveSubscription, isPastDue, needsAttention, subscription } = useSubscriptionStatus();
  const router = useRouter();
  
  // Theme-aware colors for icon buttons
  const iconButtonBg = useColorModeValue('gray.100', 'gray.700');
  const iconButtonHoverBg = useColorModeValue('gray.200', 'gray.600');
  const iconButtonColor = useColorModeValue('gray.700', 'gray.200');
  const [limit, setLimit] = useState(10);
  const [loading, setIsLoading] = useState(false);
  const searchParams = useSearchParams();

  const [towRequest, setTowRequest] = useState<ITowRequest | null>(null);

  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<keyof typeof statusConfig>('ALL');
  const handlePageChange = (page: number) => {
    setPage(page);
  };

  const handlelimitChange = (limit: number) => {
    setLimit(limit);
  };
  const debouncedSearch = useDebounce(search, 500);
  const { data: dataFromAPI, isLoading } = useQuery({
    queryKey: ['all TowRequests', 'users', page, limit, debouncedSearch, selectedStatus],
    queryFn: async () => {
      const data = await queryTowRequests({
        page,
        limit,
        ...(selectedStatus !== 'ALL' ? { status: selectedStatus } : {}),
        ...(debouncedSearch ? { search: encodeURIComponent(debouncedSearch) } : {}),
      });

      return data; // Simulating API response
    },
  });

  useEffect(() => {
    if (searchParams.get('towRequestId') && dataFromAPI?.results) {
      const data = dataFromAPI.results.find((it) => it.id.toString() === searchParams.get('towRequestId'));
      if (data?.id) {
        setTowRequest(data);
      }
    }
  }, [searchParams.get('towRequestId'), dataFromAPI?.results?.length]); // Only depend on the length, not the entire results array

  const onClose = () => {
    setTowRequest(null);
    window.history.pushState({}, '', window.location.pathname);
  };
  const queryClient = useQueryClient();

  // Get company ID for subscription check
  const companyId = self?.userType === 'tow-company-owner' ? self?.id || self?._id : self?.towCompanyId;

  // Fetch subscription details
  const { data: subscriptionDetails } = useQuery({
    queryKey: ['company-subscription', companyId],
    queryFn: () => getCompanySubscription(companyId!),
    enabled: !!companyId && (self?.userType?.includes('tow-company') || false),
  });

  // Function to check subscription limits before opening one-time link dialog
  const handleOpenOneTimeLinkDialog = async () => {
    // Only check for tow company managers and owners
    if (!self?.userType?.includes('tow-company') || self?.userType === 'tow-company-employee') {
      setNewCreation(true);
      return;
    }

    // Check if user has active subscription
    if (!hasActiveSubscription || !subscriptionDetails || subscriptionDetails.status !== 'active') {
      setIsSubscriptionRequiredModalOpen(true);
      return;
    }

    // Use the lightweight API to get count and limit
    try {
      setIsLoading(true);
      const countAndLimit = await getTowRequestCountAndLimit();
      setIsLoading(false);

      if (!countAndLimit) {
        // On error, allow opening the dialog (backend will validate anyway)
        setNewCreation(true);
        return;
      }

      // Check if limit is reached
      if (countAndLimit.count >= countAndLimit.limit) {
        setIsLimitReachedModalOpen(true);
        return;
      }

      // Limit not reached, open dialog
      setNewCreation(true);
    } catch (error) {
      console.error('Error checking tow request limit:', error);
      setIsLoading(false);
      // On error, allow opening the dialog (backend will validate anyway)
      setNewCreation(true);
    }
  };

  const { mutateAsync: onFollowUp, isPending } = useMutation({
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
        description: d.message,
        type: 'success',
        duration: 10000,
      });
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) => queryKey[0] === 'all tow requests',
      });
      onClose();
    },
    onError: (error) => {
      toaster.create({
        title: 'Error',
        description: error?.message,
        type: 'error',
        duration: 10000,
      });
    },
  });

  const badge = (data: ITowRequest) => {
    return (
      <Badge
        display={{ base: 'none', md: 'inline-block' }}
        position={'absolute'}
        top={-6}
        left={{ md: -5, base: -20 }}
        bg={statusConfig[data?.status]?.color}
      >
        {statusConfig[data?.status]?.label}
      </Badge>
    );
  };

  const isMobile = useBreakpointValue({ base: true, md: false });

  return (
    <Box>
      {/* Payment Warning Banner for Past Due Users */}
      {isPastDue && (
        <Box p={4} bg="orange.50" border="1px solid" borderColor="orange.200" borderRadius="md" mb={6}>
          <HStack gap={4} align="center">
            <Box>
              <Text fontSize="lg" fontWeight="bold" color="orange.600" mb={1}>
                Payment Past Due
              </Text>
              <Text fontSize="sm" color="orange.700">
                Your subscription payment is past due. Please update your payment method to avoid service interruption.
              </Text>
            </Box>
            <Spacer />
            <ButtonComponent
              colorScheme="orange"
              size="sm"
              onClick={() => (window.location.href = '/subscription-management')}
            >
              Update Payment
            </ButtonComponent>
          </HStack>
        </Box>
      )}

      {(towRequest?.id || towRequest?._id) && (
        <TowRequestDetails onClose={onClose} defaultOpen={true} extraButton={false} towRequest={towRequest} />
      )}
      {showNewCreation ? (
        <ConfirmationDialog
          isLoading={isLoading}
          size={'full'}
          onHide={() => setNewCreation(false)}
          title="Generate a one time tow request link"
        >
          <SearchExistingUsers
            onClose={() => setNewCreation(false)}
            onLimitReached={() => {
              setNewCreation(false);
              setIsLimitReachedModalOpen(true);
            }}
            onSubscriptionRequired={() => {
              setNewCreation(false);
              setIsSubscriptionRequiredModalOpen(true);
            }}
          />
        </ConfirmationDialog>
      ) : null}
      <HStack justify="flex-end" gap={3} p={4} w={'100%'} flexWrap="wrap">
        {/* Only show create button for tow company managers and owners with active subscription */}
        {(self?.userType.includes('tow-company') || self?.userType.includes('parking-spaces-provider')) &&
          hasActiveSubscription && (
            <ButtonComponent
              className="gradient-btn"
              isLoading={loading}
              bg="gray.500 !important"
              {...{ as: Link, href: routes.towRequest.new, prefetch: true }}
            >
              Create new tow
            </ButtonComponent>
          )}

        {(self?.userType.includes('tow-company-manager') || self?.userType.includes('tow-company-owner')) &&
          hasActiveSubscription && (
            <ButtonComponent isLoading={loading} onClick={handleOpenOneTimeLinkDialog}>
              Send one time link
            </ButtonComponent>
          )}

        {/* View Sent Invites button for tow company users */}
        {(self?.userType.includes('tow-company-manager') || self?.userType.includes('tow-company-owner')) &&
          hasActiveSubscription && (
            <ButtonComponent
              variant="outline"
              onClick={() => setIsSentInvitesOpen(true)}
            >
              <Send size={16} style={{ marginRight: '6px' }} />
              View Sent Invites
            </ButtonComponent>
          )}
      </HStack>

      {/* Sent Invites Popup */}
      <SentTowInvitesPopup
        isOpen={isSentInvitesOpen}
        onClose={() => setIsSentInvitesOpen(false)}
      />

      <CustomTable
        tableId="tow-requests-table"
        resizable={true}
        onRowClick={(item: ITowRequest) => {
          if (item.status !== 'COMPLETED' && item.status !== 'CANCELLED') router.push(routes.towRequest.details(item.id!));
        }}
        filters={() => {
          if (self?.userType === 'tow-company-employee') return null;
          return (
            <Box>
              <Box display={{ md: 'none', base: 'block' }}>
                <SimpleSelect
                  onChange={(e: any) => setSelectedStatus(e.value as keyof typeof statusConfig)}
                  options={Object.entries(statusConfig).map(([key, { label }]) => ({ label, value: key, key }))}
                ></SimpleSelect>
              </Box>
              <Box display={{ md: 'block', base: 'none' }}>
                <HStack
                  gap={2}
                  my={6}
                  flexWrap="wrap"
                  flexDirection={{ base: 'column', sm: 'row' }}
                  align="stretch"
                  w="full"
                >
                  {Object.entries(statusConfig).map(([key, { label, color }]) => {
                    const active = selectedStatus === key;
                    return (
                      <motion.button
                        key={key}
                        onClick={() => setSelectedStatus(key as keyof typeof statusConfig)}
                        style={{
                          borderRadius: '16px',
                          padding: '8px 16px',
                          fontWeight: 500,
                          fontSize: '14px',
                          cursor: 'pointer',
                          border: `1px solid ${color}`,
                          backgroundColor: active ? color : 'transparent',
                          color: active ? 'white' : color,
                          transition: 'all 0.3s ease',
                        }}
                        whileTap={{ scale: 0.95 }}
                        whileHover={{ scale: 1.05 }}
                      >
                        {label}
                      </motion.button>
                    );
                  })}
                </HStack>
              </Box>
            </Box>
          );
        }}
        header="Tow requests"
        // headerAction={

        // }
        getRowStyling={getRowStyling}
        fields={towRequests(self?.userType as any, badge, isMobile)[0].fields}
        items={dataFromAPI?.results ?? []}
        page={page}
        pageSize={limit}
        openAllAccordion={dataFromAPI?.totalResults === 1}
        count={dataFromAPI?.totalResults || 0}
        onPageChange={handlePageChange}
        isLoading={isLoading}
        action={(towRequest: any) => {
          return (
            <HStack justify="flex-end" gap={3} mt={2} w={'100%'}>
              <IconButton 
                onClick={() => setTowRequest(towRequest)}
                bg={iconButtonBg}
                color={iconButtonColor}
                _hover={{ bg: iconButtonHoverBg }}
              >
                <Eye size={18} />
              </IconButton>
              {towRequest?.status === 'CANCELLED' || towRequest?.status === 'COMPLETED' ? null : self?.userType.includes(
                  'tow-company'
                ) ? (
                <IconButton
                  bg={iconButtonBg}
                  color={iconButtonColor}
                  _hover={{ bg: iconButtonHoverBg }}
                  {...{ as: Link, prefetch: true, href: routes.towRequest.details(towRequest.id || towRequest._id) }}
                >
                  <Edit size={18} />
                </IconButton>
              ) : null}

              
              {towRequest?.status === 'COMPLETED' ? (
                <IconButton
                  bg={iconButtonBg}
                  color={iconButtonColor}
                  _hover={{ bg: iconButtonHoverBg }}
                  {...{ as: Link, prefetch: true, href: routes.towRequest.invoice(towRequest.id || towRequest._id) }}
                >
                  <FileText size={18} />
                </IconButton>
              ) : null}
              <IconButton
                bg={iconButtonBg}
                color={iconButtonColor}
                _hover={{ bg: iconButtonHoverBg }}
                {...{ as: Link, prefetch: true, href: routes.towRequest.details(towRequest.id || towRequest._id) }}
              >
                <MapPin size={18} />
              </IconButton>
              {self?.id?.toString() === towRequest?.requestCreatedBy?.toString() &&
                towRequest.status !== 'COMPLETED' &&
                towRequest.status !== 'CANCELLED' && (
                  <ButtonComponent
                    bg="green.500"
                    isLoading={isPending}
                    onClick={() => onFollowUp({ towRequestId: towRequest.id || towRequest._id! })}
                  >
                    Follow up
                  </ButtonComponent>
                )}
            </HStack>
          );
        }}
        onPageSizeChange={handlelimitChange}
      />

      {/* Modals */}
      <TowRequestLimitReachedModal isOpen={isLimitReachedModalOpen} onClose={() => setIsLimitReachedModalOpen(false)} />
      {isSubscriptionRequiredModalOpen && <SubscriptionRequiredModal />}
    </Box>
  );
}
