'use client';

import { Badge, Box, Card, HStack, SimpleGrid, Stack, Text, VStack } from '@chakra-ui/react';
import { Calendar, CheckCircle, DollarSign, MapPin, XCircle } from 'lucide-react';

import { IJurisdiction } from '@/app/_services/jurisdiction.service';
import { useColorModeValue } from '@/components/ui/color-mode';

interface JurisdictionPreviewProps {
  jurisdiction: IJurisdiction;
}

export const JurisdictionPreview = ({ jurisdiction }: JurisdictionPreviewProps) => {
  // Theme colors
  const iconColor = useColorModeValue('#4A5568', '#A0AEC0');
  
  const {
    name,
    description,
    city,
    state,
    zip,
    county,
    lat,
    lng,
    charges: {
      unloadedEnrouteMileage,
      loadedHookedMileage,
      impoundFee,
      privatePropertyTowFee,
      notificationFee,
      dailyImpoundRate,
    },
    chargesUpdatedAt,
    isVerified,
    createdAt,
    updatedAt,
  } = jurisdiction;

  // Theme-aware colors
  const cardBg = useColorModeValue('white', 'gray.800');
  const cardBorder = useColorModeValue('gray.200', 'gray.700');
  const titleColor = useColorModeValue('gray.900', 'gray.100');
  const descriptionColor = useColorModeValue('gray.600', 'gray.400');
  const sectionTitleColor = useColorModeValue('gray.800', 'gray.200');
  const labelColor = useColorModeValue('gray.700', 'gray.300');
  const badgeBg = useColorModeValue('purple.100', 'purple.900');
  const badgeText = useColorModeValue('purple.800', 'purple.200');
  const verifiedColor = useColorModeValue('green.600', 'green.400');
  const unverifiedColor = useColorModeValue('red.600', 'red.400');

  const formatDate = (dateString?: string) => {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Card.Root borderWidth="1px" borderColor={cardBorder} rounded="2xl" shadow="md" bg={cardBg}>
      <Card.Body gap="6">
        {/* Header with Title, Description, and Status */}
        <VStack gap="3" align="stretch">
          <HStack justify="space-between" align="flex-start">
            <VStack align="flex-start" gap="1">
              <Card.Title fontSize="xl" fontWeight="bold" color={titleColor}>
                {name}
              </Card.Title>
              <Card.Description color={descriptionColor}>{description}</Card.Description>
            </VStack>
            <Badge
              colorPalette={isVerified ? 'green' : 'red'}
              px={3}
              py={1}
              rounded="full"
              fontSize="sm"
              fontWeight="medium"
            >
              <HStack gap={1}>
                {isVerified ? <CheckCircle size={14} /> : <XCircle size={14} />}
                <Text>{isVerified ? 'Verified' : 'Unverified'}</Text>
              </HStack>
            </Badge>
          </HStack>
        </VStack>

        {/* Location Info */}
        <Stack gap="3">
          <HStack gap="2">
            <MapPin size={16} color={iconColor} />
            <Text fontWeight="semibold" color={sectionTitleColor} fontSize="md">
              Location Details
            </Text>
          </HStack>
          <SimpleGrid columns={{ base: 1, md: 2 }} gap={4}>
            <InfoItem label="City" value={city} />
            <InfoItem label="State" value={state} />
            <InfoItem label="ZIP Code" value={zip} />
            <InfoItem label="County" value={county} />
            <InfoItem label="Latitude" value={lat?.toFixed(6)} />
            <InfoItem label="Longitude" value={lng?.toFixed(6)} />
          </SimpleGrid>
        </Stack>

        {/* Charges Info */}
        <Stack gap="3">
          <HStack gap="2">
            <DollarSign size={16} color={iconColor} />
            <Text fontWeight="semibold" color={sectionTitleColor} fontSize="md">
              Pricing & Charges
            </Text>
          </HStack>
          <SimpleGrid columns={{ base: 1, md: 2 }} gap={4}>
            <InfoItem label="Unloaded Enroute Mileage" value={unloadedEnrouteMileage} isCurrency />
            <InfoItem label="Loaded Hooked Mileage" value={loadedHookedMileage} isCurrency />
            <InfoItem label="Impound Fee" value={impoundFee} isCurrency />
            <InfoItem label="Private Property Tow Fee" value={privatePropertyTowFee} isCurrency />
            <InfoItem label="Notification Fee" value={notificationFee} isCurrency />
            <InfoItem label="Daily Impound Rate" value={dailyImpoundRate} isCurrency />
          </SimpleGrid>
        </Stack>

        {/* Metadata */}
        <Stack gap="3">
          <HStack gap="2">
            <Calendar size={16} color={iconColor} />
            <Text fontWeight="semibold" color={sectionTitleColor} fontSize="md">
              Metadata
            </Text>
          </HStack>
          <SimpleGrid columns={{ base: 1, md: 2 }} gap={4}>
            <InfoItem label="Charges Updated" value={formatDate(chargesUpdatedAt)} />
            <InfoItem label="Created" value={formatDate(createdAt)} />
            <InfoItem label="Last Updated" value={formatDate(updatedAt)} />
            <InfoItem label="Status" value={isVerified ? 'Verified' : 'Unverified'} />
          </SimpleGrid>
        </Stack>
      </Card.Body>
    </Card.Root>
  );
};

const InfoItem = ({
  label,
  value,
  isCurrency = false,
}: {
  label: string;
  value: string | number | undefined;
  isCurrency?: boolean;
}) => {
  const labelColor = useColorModeValue('gray.700', 'gray.300');
  const badgeBg = useColorModeValue('purple.100', 'purple.900');
  const badgeText = useColorModeValue('purple.800', 'purple.200');

  return (
    <Box>
      <Text fontSize="sm" color={labelColor} fontWeight="medium">
        {label}
      </Text>
      <Badge 
        bg={badgeBg} 
        color={badgeText}
        px={3} 
        py={1} 
        rounded="md"
        fontSize="sm"
        fontWeight="medium"
      >
        {value !== undefined && value !== null
          ? isCurrency
            ? `$${value}`
            : value
          : '—'}
      </Badge>
    </Box>
  );
};
