'use client';

import {
  Badge,
  Box,
  Flex,
  HStack,
  Icon,
  Separator,
  Stack,
  Text,
  VStack,
} from '@chakra-ui/react';
import { Car, Check, Clock, MapPin, User, X, XCircle } from 'lucide-react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { ITowRequest, updateTowRequestStatus } from '@/app/_services/tow-requests.service';
import { useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import ButtonComponent from '@/components/Buttons/Button';
import { routes } from '@/app/_routes/routes';
import { toaster } from '@/components/ui/toaster';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useRouter } from 'next/navigation';

interface TowRequestAssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  towRequest: ITowRequest;
  onAccept?: () => void;
  onReject?: () => void;
  onCancel?: () => void;
}

export default function TowRequestAssignmentModal({
  isOpen,
  onClose,
  towRequest,
  onAccept,
  onReject,
  onCancel,
}: TowRequestAssignmentModalProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isProcessing, setIsProcessing] = useState(false);
  const autoCloseTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // Theme-aware colors
  const iconColor = useColorModeValue('gray.600', 'gray.400');
  const headingColor = useColorModeValue('gray.700', 'gray.300');
  const textColor = useColorModeValue('gray.800', 'gray.100');
  const subTextColor = useColorModeValue('gray.600', 'gray.400');
  const lightTextColor = useColorModeValue('gray.500', 'gray.500');
  const separatorColor = useColorModeValue('gray.200', 'gray.600');
  const plateTextColor = useColorModeValue('gray.800', 'gray.100');
  const requesterNameColor = useColorModeValue('gray.800', 'gray.100');

  // Auto-close modal after 5 minutes from assignment time
  useEffect(() => {
    if (!isOpen) return;

    // Clear any existing timeout
    if (autoCloseTimeoutRef.current) {
      clearTimeout(autoCloseTimeoutRef.current);
      autoCloseTimeoutRef.current = null;
    }

    // Calculate time remaining until 5 minutes from assignment time
    const assignmentTime = new Date(towRequest?.towAssignedAt || towRequest?.createdAt || new Date());
    const fiveMinutesFromAssignment = new Date(assignmentTime.getTime() + 5 * 60 * 1000);
    const now = new Date();
    const timeUntilAutoClose = fiveMinutesFromAssignment.getTime() - now.getTime();

    // Only set timeout if there's still time remaining (more than 1 second)
    if (timeUntilAutoClose > 1000) {
      console.log('⏰ Setting auto-close timeout for', Math.round(timeUntilAutoClose / 1000), 'seconds');
      autoCloseTimeoutRef.current = setTimeout(() => {
        console.log('⏰ Auto-close timeout triggered');
        toaster.create({
          title: 'Assignment Expired',
          description: 'This tow assignment has expired and will be reassigned to another operator.',
          type: 'warning',
          duration: 5000,
        });
        onClose();
      }, timeUntilAutoClose);
    } else {
      // If 5 minutes have already passed, don't show the modal at all
      console.log('⏰ Assignment is already expired, not setting timeout');
      // Don't show toaster or close immediately - let the user handle it normally
    }

    // Cleanup timeout on unmount or when modal closes
    return () => {
      if (autoCloseTimeoutRef.current) {
        clearTimeout(autoCloseTimeoutRef.current);
        autoCloseTimeoutRef.current = null;
      }
    };
  }, [isOpen, towRequest?.towAssignedAt, towRequest?.createdAt]); // Depend on assignment time

  // Cleanup timeout on component unmount
  useEffect(() => {
    return () => {
      if (autoCloseTimeoutRef.current) {
        clearTimeout(autoCloseTimeoutRef.current);
        autoCloseTimeoutRef.current = null;
      }
    };
  }, []);

  const { mutateAsync: updateStatus, isPending } = useMutation({
    mutationFn: updateTowRequestStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) => 
          queryKey[0] === 'all tow requests' || 
          queryKey[1] === (towRequest.id || towRequest._id) ||
          queryKey[0] === 'tow-request-ids'
      });
    },
  });

  const handleAccept = async () => {
    try {
      setIsProcessing(true);
      
      // Clear auto-close timeout since user is taking action
      if (autoCloseTimeoutRef.current) {
        clearTimeout(autoCloseTimeoutRef.current);
        autoCloseTimeoutRef.current = null;
      }
      
      await updateStatus({
        towRequestId: towRequest.id || towRequest._id,
        status: 'ACCEPTED',
      });
      
      toaster.create({
        title: 'Request Accepted',
        description: 'You have successfully accepted the tow request',
        type: 'success',
        duration: 5000,
      });
      
      onAccept?.();
      onClose();
      
      // Navigate to the tow request page
      router.push(routes.towRequest.details(towRequest.id || towRequest._id || ''));
    } catch (error: any) {
      toaster.create({
        title: 'Error',
        description: error?.message || 'Failed to accept the request',
        type: 'error',
        duration: 5000,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async () => {
    try {
      setIsProcessing(true);
      
      // Clear auto-close timeout since user is taking action
      if (autoCloseTimeoutRef.current) {
        clearTimeout(autoCloseTimeoutRef.current);
        autoCloseTimeoutRef.current = null;
      }
      
      await updateStatus({
        towRequestId: towRequest.id || towRequest._id,
        status: 'REJECTED',
      });
      
      toaster.create({
        title: 'Request Rejected',
        description: 'You have rejected the tow request',
        type: 'info',
        duration: 5000,
      });
      
      onReject?.();
      onClose();
    } catch (error: any) {
      toaster.create({
        title: 'Error',
        description: error?.message || 'Failed to reject the request',
        type: 'error',
        duration: 5000,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancel = async () => {
    try {
      setIsProcessing(true);
      
      // Clear auto-close timeout since user is taking action
      if (autoCloseTimeoutRef.current) {
        clearTimeout(autoCloseTimeoutRef.current);
        autoCloseTimeoutRef.current = null;
      }
      
      await updateStatus({
        towRequestId: towRequest.id || towRequest._id,
        status: 'CANCELLED',
      });
      
      toaster.create({
        title: 'Request Cancelled',
        description: 'You have cancelled the tow request',
        type: 'info',
        duration: 5000,
      });
      
      onCancel?.();
      onClose();
    } catch (error: any) {
      toaster.create({
        title: 'Error',
        description: error?.message || 'Failed to cancel the request',
        type: 'error',
        duration: 5000,
      });
    } finally {
      setIsProcessing(false);
    }
  };


  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  return (
    <DialogComponent
      isOpen={isOpen}
      onOpenChange={onClose}
      title="New Tow Assignment"
      size="md"
    >
      <VStack gap={4} align="stretch">
            {/* Vehicle Info */}
            <Box>
              <HStack mb={2}>
                <Icon as={Car} w={4} h={4} color={iconColor} />
                <Text fontWeight="semibold" color={headingColor}>
                  Vehicle Information
                </Text>
              </HStack>
              <Text fontSize="lg" fontWeight="bold" color={plateTextColor}>
                {towRequest.licensePlates?.[0]?.plateText || 'N/A'}
              </Text>
              {(towRequest.vehicleMake || towRequest.vehicleModel) && (
                <Text color={subTextColor} fontSize="sm">
                  {[towRequest.vehicleMake, towRequest.vehicleModel, towRequest.vehicleColor]
                    .filter(Boolean)
                    .join(' ')}
                </Text>
              )}
            </Box>

            <Separator borderColor={separatorColor} />

            {/* Location Info */}
            <Box>
              <HStack mb={2}>
                <Icon as={MapPin} w={4} h={4} color={iconColor} />
                <Text fontWeight="semibold" color={headingColor}>
                  Pickup Location
                </Text>
              </HStack>
              <Text color={subTextColor} fontSize="sm">
                {towRequest?.location?.address || 'Location not specified'}
              </Text>
            </Box>

            <Separator borderColor={separatorColor} />

            {/* Requester Info */}
            <Box>
              <HStack mb={2}>
                <Icon as={User} w={4} h={4} color={iconColor} />
                <Text fontWeight="semibold" color={headingColor}>
                  Requester
                </Text>
              </HStack>
              <Text color={requesterNameColor} fontWeight="medium">
                {towRequest?.requesterName || 'Unknown'}
              </Text>
              <Text color={subTextColor} fontSize="sm">
                {towRequest?.requesterPhoneNumber || 'N/A'}
              </Text>
            </Box>

            <Separator borderColor={separatorColor} />

            {/* Assignment Info */}
            <Box>
              <HStack mb={2}>
                <Icon as={Clock} w={4} h={4} color={iconColor} />
                <Text fontWeight="semibold" color={headingColor}>
                  Assignment Details
                </Text>
              </HStack>
              <Text color={subTextColor} fontSize="sm">
                Assigned by <strong>{towRequest?.assignedByName || 'Manager'}</strong>
              </Text>
              <Text color={lightTextColor} fontSize="xs">
                {formatTimeAgo(towRequest?.towAssignedAt || new Date().toISOString())}
              </Text>
            </Box>
      </VStack>

      <MainFooter mt={8}>
        <Stack 
          direction={{ base: "column", sm: "row" }} 
          gap={3} 
          w="full"
        >
          <ButtonComponent
            onClick={handleReject}
            isLoading={isProcessing}
            disabled={isPending}
            flex="1"
            w={{ base: "100%", sm: "auto" }}
            size={{ base: "sm", md: "md" }}
            fontSize={{ base: "sm", md: "md" }}
            py={{ base: 3, md: 4 }}
          >
            <XCircle size={20} style={{ marginRight: '8px' }} />
            Reject
          </ButtonComponent>
          
          <ButtonComponent
            onClick={handleCancel}
            disabled={isProcessing || isPending}
            w={{ base: "100%", sm: "auto" }}
            flex="1"
            size={{ base: "sm", md: "md" }}
            fontSize={{ base: "sm", md: "md" }}
            py={{ base: 3, md: 4 }}
          >
            <X size={20} style={{ marginRight: '8px' }} />
            Cancel
          </ButtonComponent>
          
          <ButtonComponent
            className="gradient-btn"
            onClick={handleAccept}
            isLoading={isProcessing}
            disabled={isPending}
            flex="1"
            w={{ base: "100%", sm: "auto" }}
            size={{ base: "sm", md: "md" }}
            fontSize={{ base: "sm", md: "md" }}
            py={{ base: 3, md: 4 }}
          >
            <Check size={20} style={{ marginRight: '8px' }} />
            Accept
          </ButtonComponent>
        </Stack>
      </MainFooter>
    </DialogComponent>
  );
}
