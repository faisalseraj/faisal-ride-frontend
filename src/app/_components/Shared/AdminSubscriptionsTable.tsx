'use client';

import {
  Box,
  Button,
  Card,
  CardBody,
  CardHeader,
  Flex,
  HStack,
  Icon,
  Input,
  Text,
  VStack,
  useDisclosure,
} from '@chakra-ui/react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { Edit, RefreshCw, Search } from 'lucide-react';
import {
  bulkUpdateSubscriptionStatus,
  cancelSubscription,
  deleteSubscription,
  getAllSubscriptions,
  getSubscriptionDetails,
  getSubscriptionStats,
  updateSubscription,
} from '@/app/_services/admin-subscriptions.service';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { CustomTable } from './Table';
import { adminSubscriptionFields } from '@/app/_components/constants/AdminSubscriptionFields';
import { toaster } from '@/components/ui/toaster';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useState } from 'react';

export const AdminSubscriptionsTable = () => {
  const { open: isBulkActionOpen, onOpen: onBulkActionOpen, onClose: onBulkActionClose } = useDisclosure();
  const { open: isDeleteOpen, onOpen: onDeleteOpen, onClose: onDeleteClose } = useDisclosure();
  const { open: isEditOpen, onOpen: onEditOpen, onClose: onEditClose } = useDisclosure();
  const { open: isCancelOpen, onOpen: onCancelOpen, onClose: onCancelClose } = useDisclosure();
  const [selectedSubscriptions, setSelectedSubscriptions] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState<'active' | 'expired' | 'canceled'>('active');
  const [subscriptionToDelete, setSubscriptionToDelete] = useState<string | null>(null);
  const [subscriptionToEdit, setSubscriptionToEdit] = useState<string | null>(null);
  const [subscriptionToCancel, setSubscriptionToCancel] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState({
    tierId: '',
    startDate: '',
    endDate: '',
    status: 'active' as 'active' | 'expired' | 'canceled' | 'past_due' | 'incomplete',
    autoRenew: false,
    paymentMethod: '',
  });
  const [filters, setFilters] = useState({
    search: '',
    status: 'active' as '' | 'active' | 'expired' | 'canceled',
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    sortBy: 'createdAt',
  });

  const queryClient = useQueryClient();

  // Theme-aware colors
  const cardBg = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.600', 'gray.300');
  const headingColor = useColorModeValue('gray.800', 'gray.100');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const dangerBg = useColorModeValue('red.50', 'red.900');
  const dangerBorder = useColorModeValue('red.200', 'red.700');
  const dangerText = useColorModeValue('red.800', 'red.200');
  const dangerSubtext = useColorModeValue('red.700', 'red.300');

  // Fetch subscriptions
  const {
    data: subscriptionsData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['admin-subscriptions', filters, pagination],
    queryFn: () =>
      getAllSubscriptions({
        ...filters,
        status: filters.status || 'active',
        ...pagination,
      }),
  });

  // Fetch stats
  const { data: stats } = useQuery({
    queryKey: ['subscription-stats'],
    queryFn: getSubscriptionStats,
  });

  // Bulk update mutation
  const bulkUpdateMutation = useMutation({
    mutationFn: ({ subscriptionIds, status }: { subscriptionIds: string[]; status: 'active' | 'expired' | 'canceled' }) =>
      bulkUpdateSubscriptionStatus(subscriptionIds, status),
    onSuccess: () => {
      toaster.create({
        title: 'Success',
        description: 'Subscriptions updated successfully',
        type: 'success',
        duration: 5000,
      });
      queryClient.invalidateQueries({ queryKey: ['admin-subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['subscription-stats'] });
      setSelectedSubscriptions([]);
      onBulkActionClose();
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error',
        description: error?.message || 'Failed to update subscriptions',
        type: 'error',
        duration: 5000,
      });
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: deleteSubscription,
    onSuccess: () => {
      toaster.create({
        title: 'Success',
        description: 'Subscription deleted successfully',
        type: 'success',
        duration: 5000,
      });
      queryClient.invalidateQueries({ queryKey: ['admin-subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['subscription-stats'] });
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error',
        description: error?.message || 'Failed to delete subscription',
        type: 'error',
        duration: 5000,
      });
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: ({ subscriptionId, data }: { subscriptionId: string; data: any }) =>
      updateSubscription(subscriptionId, data),
    onSuccess: () => {
      toaster.create({
        title: 'Success',
        description: 'Subscription updated successfully',
        type: 'success',
        duration: 5000,
      });
      queryClient.invalidateQueries({ queryKey: ['admin-subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['subscription-stats'] });
      onEditClose();
      setSubscriptionToEdit(null);
      setEditFormData({
        tierId: '',
        startDate: '',
        endDate: '',
        status: 'active',
        autoRenew: false,
        paymentMethod: '',
      });
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error',
        description: error?.message || 'Failed to update subscription',
        type: 'error',
        duration: 5000,
      });
    },
  });

  // Cancel mutation
  const cancelMutation = useMutation({
    mutationFn: cancelSubscription,
    onSuccess: () => {
      toaster.create({
        title: 'Success',
        description: 'Subscription canceled successfully',
        type: 'success',
        duration: 5000,
      });
      queryClient.invalidateQueries({ queryKey: ['admin-subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['subscription-stats'] });
      onCancelClose();
      setSubscriptionToCancel(null);
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error',
        description: error?.message || 'Failed to cancel subscription',
        type: 'error',
        duration: 5000,
      });
    },
  });

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleBulkAction = () => {
    if (selectedSubscriptions.length === 0) {
      toaster.create({
        title: 'No Selection',
        description: 'Please select subscriptions to update',
        type: 'warning',
        duration: 3000,
      });
      return;
    }
    onBulkActionOpen();
  };

  const handleConfirmBulkAction = () => {
    bulkUpdateMutation.mutate({
      subscriptionIds: selectedSubscriptions,
      status: bulkStatus,
    });
  };

  const handleDeleteSubscription = (subscriptionId: string) => {
    setSubscriptionToDelete(subscriptionId);
    onDeleteOpen();
  };

  const handleConfirmDelete = () => {
    if (subscriptionToDelete) {
      deleteMutation.mutate(subscriptionToDelete);
      onDeleteClose();
      setSubscriptionToDelete(null);
    }
  };

  const handleEditSubscription = async (subscriptionId: string) => {
    try {
      const subscription = await getSubscriptionDetails(subscriptionId);
      if (!subscription) {
        toaster.create({
          title: 'Error',
          description: 'Subscription not found',
          type: 'error',
          duration: 5000,
        });
        return;
      }
      setSubscriptionToEdit(subscriptionId);
      setEditFormData({
        tierId: subscription.tierId._id,
        startDate: subscription.startDate.split('T')[0], // Convert to YYYY-MM-DD format
        endDate: subscription.endDate.split('T')[0], // Convert to YYYY-MM-DD format
        status: subscription.status,
        autoRenew: subscription.autoRenew,
        paymentMethod: subscription.paymentMethod || '',
      });
      onEditOpen();
    } catch (error) {
      toaster.create({
        title: 'Error',
        description: 'Failed to load subscription details',
        type: 'error',
        duration: 5000,
      });
    }
  };

  const handleConfirmEdit = () => {
    if (subscriptionToEdit) {
      updateMutation.mutate({
        subscriptionId: subscriptionToEdit,
        data: editFormData,
      });
    }
  };

  const handleEditFormChange = (key: string, value: any) => {
    setEditFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleCancelSubscription = (subscriptionId: string) => {
    setSubscriptionToCancel(subscriptionId);
    onCancelOpen();
  };

  const handleConfirmCancel = () => {
    if (subscriptionToCancel) {
      cancelMutation.mutate(subscriptionToCancel);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'green';
      case 'expired':
        return 'red';
      case 'canceled':
        return 'orange';
      default:
        return 'gray';
    }
  };

  // Create fields with action handlers
  const fieldsWithActions = adminSubscriptionFields[0].fields.map((field: any) => {
    if (field.key === 'action') {
      return {
        ...field,
        action: (item: any) =>
          field.action?.(item, null, handleDeleteSubscription, handleEditSubscription, handleCancelSubscription),
      };
    }
    return field;
  });

  return (
    <>
      <Card.Root bg={cardBg} borderRadius="lg" boxShadow="md">
        <CardHeader>
          <Flex justify="space-between" align="center" wrap="wrap" gap={4}>
            <VStack align="start" gap={2}>
              <Text fontSize="2xl" fontWeight="bold" color={headingColor}>
                Subscription Management
              </Text>
              <Text color={textColor}>Manage all user subscriptions and billing</Text>
            </VStack>
            <HStack gap={2}>
              <Button
                size="sm"
                variant="outline"
                colorPalette="blue"
                onClick={() => queryClient.invalidateQueries({ queryKey: ['admin-subscriptions'] })}
                loading={isLoading}
              >
                <Icon as={RefreshCw} boxSize={4} mr={2} />
                Refresh
              </Button>
              {selectedSubscriptions.length > 0 && (
                <Button size="sm" colorPalette="orange" onClick={handleBulkAction}>
                  <Icon as={Edit} boxSize={4} mr={2} />
                  Bulk Action ({selectedSubscriptions.length})
                </Button>
              )}
            </HStack>
          </Flex>
        </CardHeader>
        <CardBody p={0}>
          {/* Stats Cards */}
          {stats && (
            <Box p={6} borderBottom="1px solid" borderColor={borderColor}>
              <HStack gap={6} wrap="wrap">
                <VStack align="start" gap={1}>
                  <Text fontSize="2xl" fontWeight="bold" color="blue.500">
                    {stats.totalSubscriptions}
                  </Text>
                  <Text color={textColor} fontSize="sm">
                    Total Subscriptions
                  </Text>
                </VStack>
                <VStack align="start" gap={1}>
                  <Text fontSize="2xl" fontWeight="bold" color="green.500">
                    {stats.activeSubscriptions}
                  </Text>
                  <Text color={textColor} fontSize="sm">
                    Active
                  </Text>
                </VStack>
                <VStack align="start" gap={1}>
                  <Text fontSize="2xl" fontWeight="bold" color="red.500">
                    {stats.expiredSubscriptions}
                  </Text>
                  <Text color={textColor} fontSize="sm">
                    Expired
                  </Text>
                </VStack>
                <VStack align="start" gap={1}>
                  <Text fontSize="2xl" fontWeight="bold" color="orange.500">
                    {stats.canceledSubscriptions}
                  </Text>
                  <Text color={textColor} fontSize="sm">
                    Canceled
                  </Text>
                </VStack>
                <VStack align="start" gap={1}>
                  <Text fontSize="2xl" fontWeight="bold" color="green.500">
                    ${stats.revenue?.daily?.total?.toFixed(2) || '0.00'}
                  </Text>
                  <Text color={textColor} fontSize="sm">
                    Daily Revenue
                  </Text>
                </VStack>
                <VStack align="start" gap={1}>
                  <Text fontSize="2xl" fontWeight="bold" color="purple.500">
                    ${stats.revenue?.monthly?.total?.toFixed(2) || '0.00'}
                  </Text>
                  <Text color={textColor} fontSize="sm">
                    Monthly Revenue
                  </Text>
                </VStack>

                <VStack align="start" gap={1}>
                  <Text fontSize="2xl" fontWeight="bold" color="blue.500">
                    ${stats.revenue?.yearly?.total?.toFixed(2) || '0.00'}
                  </Text>
                  <Text color={textColor} fontSize="sm">
                    Yearly Revenue
                  </Text>
                </VStack>
                <VStack align="start" gap={1}>
                  <Text fontSize="2xl" fontWeight="bold" color="orange.500">
                    ${stats.revenue?.total?.total?.toFixed(2) || '0.00'}
                  </Text>
                  <Text color={textColor} fontSize="sm">
                    Total Revenue
                  </Text>
                </VStack>
                <VStack align="start" gap={1}>
                  <Text fontSize="2xl" fontWeight="bold" color="yellow.500">
                    {stats.expiringSoon}
                  </Text>
                  <Text color={textColor} fontSize="sm">
                    Expiring Soon
                  </Text>
                </VStack>
              </HStack>
            </Box>
          )}

          {/* Filters */}
          <Box p={6} borderBottom="1px solid" borderColor={borderColor}>
            <HStack gap={4} wrap="wrap">
              <Box flex="1" minW="200px">
                <HStack>
                  <Icon as={Search} boxSize={4} color="gray.500" />
                  <Input
                    placeholder="Search by name, email, or company..."
                    value={filters.search}
                    onChange={(e) => handleFilterChange('search', e.target.value)}
                  />
                </HStack>
              </Box>
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                style={{ width: '150px', padding: '8px', borderRadius: '4px', border: '1px solid #e2e8f0' }}
              >
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="expired">Expired</option>
                <option value="canceled">Canceled</option>
              </select>
              <select
                value={pagination.sortBy}
                onChange={(e) => setPagination((prev) => ({ ...prev, sortBy: e.target.value }))}
                style={{ width: '150px', padding: '8px', borderRadius: '4px', border: '1px solid #e2e8f0' }}
              >
                <option value="createdAt">Created Date</option>
                <option value="endDate">End Date</option>
                <option value="status">Status</option>
                <option value="companyId.firstName">Company Name</option>
              </select>
            </HStack>
          </Box>

          {/* Table */}
          <CustomTable
            tableId="admin-subscriptions-table"
            resizable={true}
            fields={fieldsWithActions}
            items={subscriptionsData?.results || []}
            isLoading={isLoading}
            header="All Subscriptions"
            subHeader="Manage subscription status, tiers, and billing"
            emptyState={
              <VStack gap={4} py={10}>
                <Text color={textColor} fontSize="lg">
                  No subscriptions found
                </Text>
                <Text color={textColor} fontSize="sm">
                  Try adjusting your filters or create a new subscription
                </Text>
              </VStack>
            }
          />
        </CardBody>
      </Card.Root>

      {/* Bulk Action Modal */}
      <DialogComponent isOpen={isBulkActionOpen} onOpenChange={onBulkActionClose} title="Bulk Update Subscriptions">
        <VStack gap={4} align="stretch">
          <Text color={textColor}>
            You are about to update {selectedSubscriptions.length} subscription(s). Choose the new status:
          </Text>

          <select
            value={bulkStatus}
            onChange={(e) => setBulkStatus(e.target.value as 'active' | 'expired' | 'canceled')}
            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #e2e8f0' }}
          >
            <option value="active">Active</option>
            <option value="expired">Expired</option>
            <option value="canceled">Canceled</option>
          </select>

          <Text color={textColor} fontSize="sm">
            This action will update all selected subscriptions to "{bulkStatus}" status.
          </Text>
        </VStack>

        <MainFooter>
          <Button variant="ghost" mr={3} onClick={onBulkActionClose}>
            Cancel
          </Button>
          <Button colorPalette="orange" onClick={handleConfirmBulkAction} loading={bulkUpdateMutation.isPending}>
            Update {selectedSubscriptions.length} Subscriptions
          </Button>
        </MainFooter>
      </DialogComponent>

      {/* Delete Confirmation Dialog */}
      <DialogComponent isOpen={isDeleteOpen} onOpenChange={onDeleteClose} title="Delete Subscription">
        <VStack gap={4} align="stretch">
          <Text color={textColor}>Are you sure you want to delete this subscription? This action cannot be undone.</Text>
          <Box p={4} bg={dangerBg} borderRadius="md" border="1px solid" borderColor={dangerBorder}>
            <VStack gap={2} align="start">
              <Text color={dangerText} fontWeight="semibold" fontSize="sm">
                Warning: This will permanently delete:
              </Text>
              <Text color={dangerSubtext} fontSize="sm">
                • The subscription record
              </Text>
              <Text color={dangerSubtext} fontSize="sm">
                • All associated billing history
              </Text>
              <Text color={dangerSubtext} fontSize="sm">
                • This action cannot be undone
              </Text>
            </VStack>
          </Box>
        </VStack>

        <MainFooter>
          <Button variant="ghost" mr={3} onClick={onDeleteClose}>
            Cancel
          </Button>
          <Button
            colorPalette="red"
            onClick={handleConfirmDelete}
            loading={deleteMutation.isPending}
            loadingText="Deleting..."
          >
            Yes, Delete Subscription
          </Button>
        </MainFooter>
      </DialogComponent>

      {/* Edit Subscription Dialog */}
      <DialogComponent isOpen={isEditOpen} onOpenChange={onEditClose} title="Edit Subscription">
        <VStack gap={4} align="stretch">
          <Text color={textColor}>Update subscription details below:</Text>

          <VStack gap={3} align="stretch">
            <Box>
              <Text fontSize="sm" fontWeight="semibold" mb={2} color={headingColor}>
                Start Date
              </Text>
              <Input
                type="date"
                value={editFormData.startDate}
                onChange={(e) => handleEditFormChange('startDate', e.target.value)}
              />
            </Box>

            <Box>
              <Text fontSize="sm" fontWeight="semibold" mb={2} color={headingColor}>
                End Date
              </Text>
              <Input
                type="date"
                value={editFormData.endDate}
                onChange={(e) => handleEditFormChange('endDate', e.target.value)}
              />
            </Box>

            <Box>
              <Text fontSize="sm" fontWeight="semibold" mb={2} color={headingColor}>
                Status
              </Text>
              <select
                value={editFormData.status}
                onChange={(e) => handleEditFormChange('status', e.target.value)}
                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #e2e8f0' }}
              >
                <option value="active">Active</option>
                <option value="expired">Expired</option>
                <option value="canceled">Canceled</option>
              </select>
            </Box>

            <Box>
              <Text fontSize="sm" fontWeight="semibold" mb={2} color={headingColor}>
                Payment Method
              </Text>
              <Input
                placeholder="Enter payment method"
                value={editFormData.paymentMethod}
                onChange={(e) => handleEditFormChange('paymentMethod', e.target.value)}
              />
            </Box>

            <HStack gap={2} align="center">
              <input
                type="checkbox"
                id="autoRenew"
                checked={editFormData.autoRenew}
                onChange={(e) => handleEditFormChange('autoRenew', e.target.checked)}
                style={{ marginRight: '8px' }}
              />
              <Text fontSize="sm" color={textColor}>
                Auto Renew
              </Text>
            </HStack>
          </VStack>
        </VStack>

        <MainFooter>
          <Button variant="ghost" mr={3} onClick={onEditClose}>
            Cancel
          </Button>
          <Button
            colorPalette="blue"
            onClick={handleConfirmEdit}
            loading={updateMutation.isPending}
            loadingText="Updating..."
          >
            Update Subscription
          </Button>
        </MainFooter>
      </DialogComponent>

      {/* Cancel Subscription Dialog */}
      <DialogComponent isOpen={isCancelOpen} onOpenChange={onCancelClose} title="Cancel Subscription">
        <VStack gap={4} align="stretch">
          <Text color={textColor}>Are you sure you want to cancel this subscription?</Text>
          <Box p={4} bg={dangerBg} borderRadius="md" border="1px solid" borderColor={dangerBorder}>
            <VStack gap={2} align="start">
              <Text color={dangerText} fontWeight="semibold" fontSize="sm">
                This action will:
              </Text>
              <Text color={dangerSubtext} fontSize="sm">
                • Change subscription status to "Canceled"
              </Text>
              <Text color={dangerSubtext} fontSize="sm">
                • Disable auto-renewal
              </Text>
              <Text color={dangerSubtext} fontSize="sm">
                • Prevent future billing
              </Text>
              <Text color={dangerSubtext} fontSize="sm">
                • Subscription can be reactivated later if needed
              </Text>
            </VStack>
          </Box>
        </VStack>

        <MainFooter>
          <Button variant="ghost" mr={3} onClick={onCancelClose}>
            Cancel
          </Button>
          <Button
            colorPalette="orange"
            onClick={handleConfirmCancel}
            loading={cancelMutation.isPending}
            loadingText="Canceling..."
          >
            Yes, Cancel Subscription
          </Button>
        </MainFooter>
      </DialogComponent>
    </>
  );
};
