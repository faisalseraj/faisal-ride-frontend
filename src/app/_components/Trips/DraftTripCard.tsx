'use client';

import { useState } from 'react';
import {
  Box,
  Flex,
  Heading,
  Text,
  VStack,
  HStack,
  Badge,
} from '@chakra-ui/react';
import {
  MapPin,
  Calendar,
  Users,
  DollarSign,
  Check,
  Trash2,
  Edit,
} from 'lucide-react';
import { useColorModeValue } from '@/components/ui/color-mode';
import { format } from 'date-fns';
import { TripDraft, clearDraftTrip } from '@/app/_utils/processDraftTrips';
import { formatPriceCompact, getCurrency } from '@/app/_utils/currency';
import { useRouter } from 'next/navigation';
import { DraftTripDialog } from './DraftTripDialog';
import { Button } from '@/components/ui/button';
import { ConfirmationDialog } from '@/app/_components/Shared/Confirmation';

interface DraftTripCardProps {
  draft: TripDraft;
  onDraftSubmitted?: () => void;
}

export function DraftTripCard({ draft, onDraftSubmitted }: DraftTripCardProps) {
  const router = useRouter();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const mutedColor = useColorModeValue('gray.600', 'gray.400');
  const prefBg = useColorModeValue('gray.50', 'gray.700');
  const accentColor = useColorModeValue('teal.500', 'teal.400');

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return format(date, 'MMM d, yyyy');
    } catch {
      return dateStr;
    }
  };

  const formatTime = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return format(date, 'h:mm a');
    } catch {
      return 'N/A';
    }
  };

  const handleEdit = () => {
    router.push('/schedule-trip');
  };

  const handleDelete = () => {
    setIsDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    clearDraftTrip();
    setIsDeleteConfirmOpen(false);
    onDraftSubmitted?.();
  };

  const handleSubmit = () => {
    setIsDialogOpen(true);
  };

  return (
    <>
      <Box
        bg={cardBg}
        borderRadius="xl"
        borderWidth="2px"
        borderColor={borderColor}
        borderStyle="dashed"
        p={6}
        _hover={{
          borderColor: accentColor,
          boxShadow: 'md',
        }}
        transition="all 0.2s"
      >
        <VStack gap={4} align="stretch">
          {/* Header */}
          <Flex justify="space-between" align="start">
            <VStack align="start" gap={1}>
              <Badge colorPalette="orange" borderRadius="full">
                Draft
              </Badge>
              <Text fontSize="xs" color={mutedColor}>
                Created {draft.createdAt ? format(new Date(draft.createdAt), 'MMM d, yyyy') : 'recently'}
              </Text>
            </VStack>
          </Flex>

          {/* Route */}
          <Box p={3} borderRadius="lg" bg={prefBg}>
            <VStack gap={2} align="stretch">
              <Flex align="center" gap={2}>
                <Box w="6px" h="6px" borderRadius="full" bg="green.500" />
                <Text fontSize="sm" fontWeight="500" >
                  {draft.origin?.city || draft.origin?.address || 'Origin'}
                </Text>
              </Flex>
              <Box ml="2px" borderLeft="2px dashed" borderColor={mutedColor} h="8px" />
              <Flex align="center" gap={2}>
                <Box w="6px" h="6px" borderRadius="full" bg="red.500" />
                <Text fontSize="sm" fontWeight="500" >
                  {draft.destination?.city || draft.destination?.address || 'Destination'}
                </Text>
              </Flex>
            </VStack>
          </Box>

          {/* Details */}
          <HStack gap={4} flexWrap="wrap">
            <HStack gap={1}>
              <Calendar size={14} color={mutedColor} />
              <Text fontSize="xs" color={mutedColor}>
                {formatDate(draft.departureDate!)}
              </Text>
            </HStack>
            <HStack gap={1}>
              <Users size={14} color={mutedColor} />
              <Text fontSize="xs" color={mutedColor}>
                {draft.totalSeats || 3} seats
              </Text>
            </HStack>
            <HStack gap={1}>
              <DollarSign size={14} color={mutedColor} />
              <Text fontSize="xs" color={mutedColor}>
                {formatPriceCompact(draft.pricePerSeat || 0, draft.currency || getCurrency())}
              </Text>
            </HStack>
          </HStack>

          {/* Actions */}
          <Flex gap={2} mt={2}>
            <Button
              size="sm"
              variant="outline"
              flex={1}
              onClick={handleEdit}
            >
              <Edit size={14} />
              <Text ml={1}>Edit</Text>
            </Button>
            <Button
              size="sm"
              variant="outline"
              colorPalette="red"
              onClick={handleDelete}
            >
              <Trash2 size={14} />
            </Button>
            <Button
              size="sm"
              bg={accentColor}
              color="white"
              flex={1}
              onClick={handleSubmit}
              _hover={{ bg: accentColor }}
            >
              <Check size={14} />
              <Text ml={1}>Submit</Text>
            </Button>
          </Flex>
        </VStack>
      </Box>

      <DraftTripDialog
        isOpen={isDialogOpen}
        onClose={() => {
          setIsDialogOpen(false);
          onDraftSubmitted?.();
        }}
        draft={draft}
      />

      {isDeleteConfirmOpen && (
        <ConfirmationDialog
          title="Delete Draft Trip"
          onConfirm={confirmDelete}
          onReject={() => setIsDeleteConfirmOpen(false)}
          onHide={() => setIsDeleteConfirmOpen(false)}
          confirmText="Yes, Delete"
          rejectText="Cancel"
        >
          <Text>
            Are you sure you want to delete this draft? This action cannot be undone.
          </Text>
        </ConfirmationDialog>
      )}
    </>
  );
}

