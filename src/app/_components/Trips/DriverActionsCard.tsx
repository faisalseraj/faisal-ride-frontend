'use client';

import { Box, VStack, HStack, Text } from '@chakra-ui/react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ITrip } from '../../_services/trips.service';
import { GradientCard } from '../Shared/GradientCard';
import { Check, Pencil, X } from 'lucide-react';

interface DriverActionsCardProps {
  trip: ITrip;
  onCompleteTrip: () => void;
  onCancelTrip: () => void;
  isCompleting?: boolean;
  isCancelling?: boolean;
}

export const DriverActionsCard = ({
  trip,
  onCompleteTrip,
  onCancelTrip,
  isCompleting = false,
  isCancelling = false,
}: DriverActionsCardProps) => {

  return (
    <GradientCard gradient="green" variant="subtle">
      <VStack gap={3}>
        {trip.status === 'scheduled' && (
          <>
            <Link href={`/trips/${trip.id}/edit`} style={{ width: '100%' }}>
              <Button
                w="100%"
                variant="outline"
                colorPalette="teal"
                size="lg"
                fontWeight="700"
                fontSize="md"
                leftIcon={<Pencil size={18} />}
              >
                Edit Trip
              </Button>
            </Link>
            <Button
              w="100%"
              variant="solid"
              colorPalette="green"
              onClick={onCompleteTrip}
              loading={isCompleting}
              size="lg"
              fontWeight="700"
              fontSize="md"
              leftIcon={<Check size={18} />}
            >
              Mark as Completed
            </Button>
            <Button
              w="100%"
              variant="outline"
              colorPalette="red"
              onClick={onCancelTrip}
              loading={isCancelling}
              size="lg"
              fontWeight="700"
              fontSize="md"
              leftIcon={<X size={18} />}
            >
              Cancel Trip
            </Button>
          </>
        )}
        {trip.status === 'active' && (
          <Button 
            w="100%" 
            variant="solid"
            colorPalette="green" 
            onClick={onCompleteTrip} 
            loading={isCompleting}
            size="lg"
            fontWeight="700"
            fontSize="md"
            leftIcon={<Check size={18} />}
          >
            Complete Trip
          </Button>
        )}
      </VStack>
    </GradientCard>
  );
};

