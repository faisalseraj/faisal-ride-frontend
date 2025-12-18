'use client';

import { Grid, Text } from '@chakra-ui/react';
import { Calendar, Clock, Users, MapPin } from 'lucide-react';
import { ITrip } from '../../_services/trips.service';
import { InfoCard } from '../Shared/InfoCard';
import { format } from 'date-fns';

interface TripDetailsGridProps {
  trip: ITrip;
}

export const TripDetailsGrid = ({ trip }: TripDetailsGridProps) => {
  const departureDate = new Date(trip.departureDate);
  const formattedDate = format(departureDate, 'EEEE, MMMM d, yyyy');

  return (
    <Grid templateColumns="repeat(2, 1fr)" gap={4} position="relative" zIndex={1}>
      <InfoCard
        icon={Calendar}
        label="DATE"
        value={formattedDate}
        colorScheme="blue"
      />
      <InfoCard
        icon={Clock}
        label="TIME"
        value={trip.departureTime}
        colorScheme="purple"
      />
      <InfoCard
        icon={Users}
        label="SEATS"
        value={
          <>
            <Text as="span" color="teal.600 dark:teal-400">{trip.availableSeats}</Text>
            {' '}of{' '}
            <Text as="span" color="gray.600 dark:gray-400">{trip.totalSeats}</Text>
            {' '}available
          </>
        }
        colorScheme="green"
      />
      <InfoCard
        icon={MapPin}
        label="DISTANCE"
        value={trip.routeDistance ? `${trip.routeDistance.toFixed(0)} km` : 'N/A'}
        colorScheme="orange"
      />
    </Grid>
  );
};

