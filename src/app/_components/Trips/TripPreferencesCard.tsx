'use client';

import { Grid, Flex, Box, Text, HStack } from '@chakra-ui/react';
import { Cigarette, Dog, Music, Luggage, MessageCircle, Users as UsersIcon } from 'lucide-react';
import { ITrip } from '../../_services/trips.service';
import { GradientCard } from '../Shared/GradientCard';

interface TripPreferencesCardProps {
  trip: ITrip;
}

export const TripPreferencesCard = ({ trip }: TripPreferencesCardProps) => {
  const PreferenceItem = ({ 
    icon: Icon, 
    allowed, 
    label, 
    colorScheme = 'green' 
  }: { 
    icon: any; 
    allowed: boolean; 
    label: string; 
    colorScheme?: 'green' | 'red' | 'blue' | 'purple';
  }) => {
    const colors = allowed 
      ? {
          bg: 'gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/40 dark:to-emerald-900/40',
          border: 'green.300 dark:green-700',
          iconBg: 'green.200 dark:bg-green-800',
          iconColor: 'green.700 dark:green-300',
          textColor: 'green.800 dark:green-200',
        }
      : {
          bg: 'gradient-to-r from-red-100 to-rose-100 dark:from-red-900/40 dark:to-rose-900/40',
          border: 'red.300 dark:red-700',
          iconBg: 'red.200 dark:bg-red-800',
          iconColor: 'red.700 dark:red-300',
          textColor: 'red.800 dark:red-200',
        };

    if (colorScheme === 'blue') {
      colors.bg = 'gradient-to-r from-blue-100 to-cyan-100 dark:from-blue-900/40 dark:to-cyan-900/40';
      colors.border = 'blue.300 dark:blue-700';
      colors.iconBg = 'blue.200 dark:bg-blue-800';
      colors.iconColor = 'blue.700 dark:blue-300';
      colors.textColor = 'blue.800 dark:blue-200';
    }

    if (colorScheme === 'purple') {
      colors.bg = 'gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/40 dark:to-pink-900/40';
      colors.border = 'purple.300 dark:purple-700';
      colors.iconBg = 'purple.200 dark:bg-purple-800';
      colors.iconColor = 'purple.700 dark:purple-300';
      colors.textColor = 'purple.800 dark:purple-200';
    }

    return (
      <Flex 
        align="center" 
        gap={3} 
        p={3} 
        borderRadius="xl" 
        bg={colors.bg}
        borderWidth="1px"
        borderColor={colors.border}
        boxShadow="0 2px 6px rgba(0,0,0,0.1)"
      >
        <Box p={2} borderRadius="lg" bg={colors.iconBg}>
          <Icon size={18} color={colors.iconColor} />
        </Box>
        <Text fontSize="sm" fontWeight="600" color={colors.textColor}>
          {label}
        </Text>
      </Flex>
    );
  };

  return (
    <GradientCard gradient="pink" variant="subtle">
      <HStack mb={5}>
        <Text fontSize="md" fontWeight="800" color="purple.700 dark:purple-300">
          Trip Preferences
        </Text>
      </HStack>
      <Grid templateColumns="repeat(2, 1fr)" gap={4}>
        <PreferenceItem 
          icon={Cigarette} 
          allowed={trip.smokingAllowed} 
          label={trip.smokingAllowed ? 'Smoking allowed' : 'No smoking'} 
        />
        <PreferenceItem 
          icon={Dog} 
          allowed={trip.petsAllowed} 
          label={trip.petsAllowed ? 'Pets welcome' : 'No pets'} 
        />
        <PreferenceItem 
          icon={Music} 
          allowed={trip.musicAllowed} 
          label={trip.musicAllowed ? 'Music allowed' : 'No music'} 
        />
        <PreferenceItem 
          icon={Luggage} 
          allowed={!!trip.luggageSpace} 
          label={trip.luggageSpace ? `Luggage OK (max ${trip.maxLuggage || 2})` : 'No luggage'} 
        />
        <PreferenceItem 
          icon={MessageCircle} 
          allowed={true} 
          label={`Chat: ${trip.chatPreference}`}
          colorScheme="blue"
        />
        <PreferenceItem 
          icon={UsersIcon} 
          allowed={true} 
          label={`Gender: ${trip.genderPreference}`}
          colorScheme="purple"
        />
      </Grid>
    </GradientCard>
  );
};

