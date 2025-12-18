'use client';

import { Box, Card, CardBody, CardHeader, Flex, Heading, Text, VStack, useDisclosure } from '@chakra-ui/react';
import { Button } from '@/components/ui/button';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { ITier, createTier, deleteTier, getAllTiers, hardDeleteTier, updateTier } from '@/app/_services/tiers.service';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { AddUpdateTier } from './AddUpdateTier';
import ButtonComponent from '@/components/Buttons/Button';
import { CustomTable } from './Table';
import { Plus } from 'lucide-react';
import { tierFields } from '../constants/TierFields';
import { toaster } from '@/components/ui/toaster';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useState } from 'react';

export const TiersTable = () => {
  const { open: isOpen, onOpen, onClose } = useDisclosure();
  const { open: isDeleteOpen, onOpen: onDeleteOpen, onClose: onDeleteClose } = useDisclosure();
  const { open: isHardDeleteOpen, onOpen: onHardDeleteOpen, onClose: onHardDeleteClose } = useDisclosure();
  const [selectedTier, setSelectedTier] = useState<ITier | null>(null);
  const [tierToDelete, setTierToDelete] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const queryClient = useQueryClient();

  // Theme-aware colors
  const cardBg = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.600', 'gray.300');
  const headingColor = useColorModeValue('gray.800', 'gray.100');
  const warningBg = useColorModeValue('orange.50', 'orange.900');
  const warningBorder = useColorModeValue('orange.200', 'orange.700');
  const warningText = useColorModeValue('orange.800', 'orange.200');
  const warningSubtext = useColorModeValue('orange.700', 'orange.300');
  const dangerBg = useColorModeValue('red.50', 'red.900');
  const dangerBorder = useColorModeValue('red.200', 'red.700');
  const dangerText = useColorModeValue('red.800', 'red.200');
  const dangerSubtext = useColorModeValue('red.700', 'red.300');

  // Fetch tiers
  const {
    data: tiers,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['tiers'],
    queryFn: getAllTiers,
  });

  // Create tier mutation
  const createMutation = useMutation({
    mutationFn: createTier,
    onSuccess: () => {
      toaster.create({
        title: 'Success',
        description: 'Tier created successfully',
        type: 'success',
        duration: 5000,
      });
      queryClient.invalidateQueries({ queryKey: ['tiers'] });
      onClose();
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error',
        description: error?.message || 'Failed to create tier',
        type: 'error',
        duration: 5000,
      });
    },
  });

  // Update tier mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ITier> }) => updateTier(id, data),
    onSuccess: () => {
      toaster.create({
        title: 'Success',
        description: 'Tier updated successfully',
        type: 'success',
        duration: 5000,
      });
      queryClient.invalidateQueries({ queryKey: ['tiers'] });
      onClose();
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error',
        description: error?.message || 'Failed to update tier',
        type: 'error',
        duration: 5000,
      });
    },
  });

  // Delete tier mutation
  const deleteMutation = useMutation({
    mutationFn: deleteTier,
    onSuccess: () => {
      toaster.create({
        title: 'Success',
        description: 'Tier deleted successfully',
        type: 'success',
        duration: 5000,
      });
      queryClient.invalidateQueries({ queryKey: ['tiers'] });
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error',
        description: error?.message || 'Failed to delete tier',
        type: 'error',
        duration: 5000,
      });
    },
  });

  // Hard delete tier mutation
  const hardDeleteMutation = useMutation({
    mutationFn: hardDeleteTier,
    onSuccess: () => {
      toaster.create({
        title: 'Success',
        description: 'Tier permanently deleted',
        type: 'success',
        duration: 5000,
      });
      queryClient.invalidateQueries({ queryKey: ['tiers'] });
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error',
        description: error?.message || 'Failed to permanently delete tier',
        type: 'error',
        duration: 5000,
      });
    },
  });

  const handleCreateTier = () => {
    setSelectedTier(null);
    setIsEditing(false);
    onOpen();
  };

  const handleEditTier = (tier: ITier) => {
    setSelectedTier(tier);
    setIsEditing(true);
    onOpen();
  };

  const handleDeleteTier = (tierId: string) => {

    setTierToDelete(tierId);
    onDeleteOpen();
  };

  const handleHardDeleteTier = (tierId: string) => {
    setTierToDelete(tierId);
    onHardDeleteOpen();
  };

  const handleConfirmDelete = () => {

    if (tierToDelete) {

      deleteMutation.mutateAsync(tierToDelete);
      onDeleteClose();
      setTierToDelete(null);
    }
  };

  const handleConfirmHardDelete = () => {
    if (tierToDelete) {
      hardDeleteMutation.mutateAsync(tierToDelete);
      onHardDeleteClose();
      setTierToDelete(null);
    }
  };

  const handleSubmit = (data: any) => {
    if (isEditing && selectedTier) {
      updateMutation.mutateAsync({ id: selectedTier.id, data });
    } else {
      createMutation.mutateAsync(data);
    }
  };

  // Create fields with action handlers
  const fieldsWithActions = tierFields[0].fields.map((field) => {
    if (field.key === 'action') {
      return {
        ...field,
        action: (item: any) => field.action?.(item, null, handleEditTier, handleDeleteTier),
      };
    }
    return field;
  });

  return (
    <>
      <Card.Root bg={cardBg} borderRadius="lg" boxShadow="md">
        <CardHeader>
          <Flex justify="space-between" align="center">
            <VStack align="start" gap={2}>
              <Heading size="lg" color={headingColor}>
                Subscription Tiers
              </Heading>
              <Text color={textColor}>Manage subscription tiers and pricing plans</Text>
            </VStack>
            <ButtonComponent colorPalette="blue" onClick={handleCreateTier} loading={createMutation.isPending}>
              <Plus size={20} style={{ marginRight: '8px' }} />
              Add Tier
            </ButtonComponent>
          </Flex>
        </CardHeader>
        <CardBody p={0}>
          <CustomTable
            tableId="tiers-table"
            resizable={true}
            fields={fieldsWithActions}
            items={tiers?.results || []}
            isLoading={isLoading}
            header="Subscription Tiers"
            subHeader="Manage your pricing plans and features"
            emptyState={
              <VStack gap={4} py={10}>
                <Text color={textColor} fontSize="lg">
                  No tiers found
                </Text>
                <ButtonComponent colorPalette="blue" onClick={handleCreateTier}>
                  <Plus size={20} style={{ marginRight: '8px' }} />
                  Create First Tier
                </ButtonComponent>
              </VStack>
            }
          />
        </CardBody>
      </Card.Root>

      <AddUpdateTier
        isOpen={isOpen}
        onClose={onClose}
        tier={selectedTier}
        isEditing={isEditing}
        onSubmit={handleSubmit}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />

      {/* Delete Confirmation Dialog */}
      <DialogComponent isOpen={isDeleteOpen} onOpenChange={onDeleteClose} title="Delete Tier">
        <VStack gap={4} align="stretch">
          <Text color={textColor}>
            Are you sure you want to delete this tier? This will deactivate the tier but preserve the data.
          </Text>
          <Box
            p={4}
            bg={warningBg}
            borderRadius="md"
            border="1px solid"
            borderColor={warningBorder}
          >
            <VStack gap={2} align="start">
              <Text color={warningText} fontWeight="semibold" fontSize="sm">
                This will:
              </Text>
              <Text color={warningSubtext} fontSize="sm">
                • Deactivate the tier (soft delete)
              </Text>
              <Text color={warningSubtext} fontSize="sm">
                • Hide it from new subscriptions
              </Text>
              <Text color={warningSubtext} fontSize="sm">
                • Preserve existing subscription data
              </Text>
            </VStack>
          </Box>
        </VStack>

        <MainFooter>
          <ButtonComponent variant="secondary" mr={3} onClick={onDeleteClose}>
            Cancel
          </ButtonComponent>
          <ButtonComponent
            colorPalette="orange"
            onClick={handleConfirmDelete}
            loading={deleteMutation.isPending}
            loadingText="Deleting..."
          >
            Yes, Delete Tier
          </ButtonComponent>
        </MainFooter>
      </DialogComponent>

      {/* Hard Delete Confirmation Dialog */}
      <DialogComponent isOpen={isHardDeleteOpen} onOpenChange={onHardDeleteClose} title="Permanently Delete Tier">
        <VStack gap={4} align="stretch">
          <Text color={textColor}>Are you sure you want to permanently delete this tier? This action cannot be undone.</Text>
          <Box
            p={4}
            bg={dangerBg}
            borderRadius="md"
            border="1px solid"
            borderColor={dangerBorder}
          >
            <VStack gap={2} align="start">
              <Text color={dangerText} fontWeight="semibold" fontSize="sm">
                Warning: This will permanently delete:
              </Text>
              <Text color={dangerSubtext} fontSize="sm">
                • The tier record completely
              </Text>
              <Text color={dangerSubtext} fontSize="sm">
                • All associated data
              </Text>
              <Text color={dangerSubtext} fontSize="sm">
                • This action cannot be undone
              </Text>
            </VStack>
          </Box>
        </VStack>

        <MainFooter>
          <ButtonComponent variant="secondary" mr={3} onClick={onHardDeleteClose}>
            Cancel
          </ButtonComponent>
          <ButtonComponent
            colorPalette="red"
            onClick={handleConfirmHardDelete}
            loading={hardDeleteMutation.isPending}
            loadingText="Permanently Deleting..."
          >
            Yes, Permanently Delete
          </ButtonComponent>
        </MainFooter>
      </DialogComponent>
    </>
  );
};
