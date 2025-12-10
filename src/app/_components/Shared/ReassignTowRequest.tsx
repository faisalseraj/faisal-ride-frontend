'use client';

import {
  Box,
  Button,
  Flex,
  HStack,
  Icon,
  Text,
  VStack,
} from '@chakra-ui/react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { RefreshCw, User } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import ButtonComponent from '@/components/Buttons/Button';
import { SimpleSelect } from '@/components/Inputs/SelectInput';
import { getMyTowCompanyEmployee } from '@/app/_services/users.service';
import { reassignTowRequest } from '@/app/_services/tow-requests.service';
import { toaster } from '@/components/ui/toaster';
import { useState } from 'react';

interface ReassignTowRequestProps {
  isOpen: boolean;
  onClose: () => void;
  towRequest: {
    id: string;
    _id?: string;
    assignedTo?: string;
    assignedToName?: string;
    status: string;
  };
  onSuccess?: () => void;
}

export default function ReassignTowRequest({
  isOpen,
  onClose,
  towRequest,
  onSuccess,
}: ReassignTowRequestProps) {
  const [selectedOperatorId, setSelectedOperatorId] = useState<string>('');
  const queryClient = useQueryClient();

  // Get available tow operators
  const { data: operatorsResponse, isLoading: operatorsLoading } = useQuery({
    queryKey: ['tow-operators', 'available'],
    queryFn: () => getMyTowCompanyEmployee(),
    enabled: isOpen,
  });

  // Filter out the currently assigned operator
  const availableOperators = operatorsResponse?.results?.filter(
    (op: any) => op._id !== towRequest.assignedTo && op.isTowOperator
  ) || [];

  const { mutateAsync: reassign, isPending } = useMutation({
    mutationFn: async () => {
      if (!selectedOperatorId) {
        throw new Error('Please select a tow operator');
      }
      return await reassignTowRequest(towRequest.id || towRequest._id!, selectedOperatorId);
    },
    onSuccess: () => {
      toaster.create({
        title: 'Success',
        description: 'Tow request has been reassigned successfully',
        type: 'success',
        duration: 5000,
      });
      
      // Invalidate relevant queries
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) => 
          queryKey[0] === 'all tow requests' || 
          queryKey[1] === (towRequest.id || towRequest._id) ||
          queryKey[0] === 'tow-request-ids'
      });
      
      onSuccess?.();
      onClose();
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error',
        description: error?.message || 'Failed to reassign tow request',
        type: 'error',
        duration: 5000,
      });
    },
  });

  const handleReassign = async () => {
    try {
      await reassign();
    } catch (error) {
      // Error is handled by onError
    }
  };

  return (
    <DialogComponent
      isOpen={isOpen}
      onOpenChange={onClose}
      title="Reassign Tow Request"
      size="md"
    >
      <VStack gap={4} align="stretch">
        {/* Current Assignment Info */}
        <Box p={4} bg="blue.50" borderRadius="lg" borderLeft="4px solid" borderColor="blue.400">
          <HStack mb={2}>
            <Icon as={User} w={4} h={4} color="blue.600" />
            <Text fontWeight="semibold" color="blue.700">
              Current Assignment
            </Text>
          </HStack>
          <Text color="blue.600" fontSize="sm">
            Currently assigned to: <strong>{towRequest.assignedToName || 'Unknown'}</strong>
          </Text>
        </Box>

        {/* Operator Selection */}
        <Box>
  
          <SimpleSelect
            label="Select New Tow Operator"
            onChange={(option: any) => setSelectedOperatorId(option?.value || '')}
            options={availableOperators.map((operator: any) => ({
              value: operator._id,
              label: `${operator.fullName} (${operator.email})`,
              key: operator._id
            }))}
          />
          {availableOperators.length === 0 && !operatorsLoading && (
            <Text color="orange.500" fontSize="sm" mt={2}>
              No available tow operators found
            </Text>
          )}
        </Box>

        {/* Warning Message */}
        <Box p={3} bg="yellow.50" borderRadius="lg" borderLeft="4px solid" borderColor="yellow.400">
          <Text fontSize="sm" color="yellow.700">
            ⚠️ <strong>Note:</strong> The current operator will be notified of the reassignment, 
            and the new operator will receive the assignment notification.
          </Text>
        </Box>
      </VStack>

      <MainFooter mt={6}>
        <HStack gap={3} w="full">
          <ButtonComponent
          bg={'green.500'}
            onClick={onClose}
            disabled={isPending}
            flex="1"
          >
            Cancel
          </ButtonComponent>
          
          <ButtonComponent
            className="gradient-btn"
            onClick={handleReassign}
            isLoading={isPending}
            disabled={!selectedOperatorId || availableOperators.length === 0}
            flex="1"
          >
            <RefreshCw size={20} style={{ marginRight: '8px' }} />
            Reassign Request
          </ButtonComponent>
        </HStack>
      </MainFooter>
    </DialogComponent>
  );
}
