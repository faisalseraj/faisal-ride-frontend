'use client';

import { Box, Grid, HStack, Text, VStack } from '@chakra-ui/react';
import React, { useState } from 'react';

import { FormSection } from './shared/FormSection';
import InputComponentControlled from '@/components/Inputs/CustomInputFieldControlled';
import { Receipt } from 'lucide-react';
import SelectJurisdiction from '../../Shared/JurisdictionSelect';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useFormContext } from 'react-hook-form';
import { useGetTowRequestById } from '@/app/_hooks/useGetTowRequestById';
import { useParams } from 'next/navigation';
import { useSelf } from '@/app/_hooks/useSelf';
import { useTowRequestCharges } from './shared/useTowRequestCharges';

export const ChargesStep = ({
  isInModal,
  onSubmit,
}: {
  isInModal?: boolean;
  onSubmit?: (data: any) => void | Promise<void>;
}) => {
  const [time, setTime] = useState(() => Date.now());
  const { self } = useSelf();
  const { watch, setValue } = useFormContext();
  const [selectedJurisdiction, setSelectedJurisdiction] = useState<any>(null);

  // Hook handles both consent and PPI charge calculations
  const { calculatedCharges } = useTowRequestCharges(selectedJurisdiction, setTime);

  const handleJurisdictionChange = (jurisdiction: any) => {
    setSelectedJurisdiction(jurisdiction);
    setValue('jurisdiction', jurisdiction.label);
  };

  const params = useParams();
  const id = params['towRequestId'] as string;
  const { towRequest } = useGetTowRequestById(id === 'new' ? undefined : id!);

  const [allLoaded, setAllLoaded] = useState(false);
  const chargeBoxBg = useColorModeValue('white', 'gray.700');
  const chargeBoxBorder = useColorModeValue('gray.200', 'gray.600');
  const chargeTitleColor = useColorModeValue('gray.800', 'gray.100');
  const chargeTextColor = useColorModeValue('gray.600', 'gray.400');
  const totalTextColor = useColorModeValue('blue.600', 'blue.400');
  const dividerColor = useColorModeValue('gray.300', 'gray.600');

  // Check if this is a consent-based tow
  const isConsentTow = watch('towType') === 'Consent' || towRequest?.towType === 'Consent';

  // For consent-based tows, show only the tow/hook fee field
  if (isConsentTow) {
    return (
      <FormSection title="Charges" icon={Receipt} onSubmit={onSubmit} hasSubmitButton={true}>
        <VStack gap={4} align="stretch">
          <Box
            p={4}
            borderWidth="1px"
            rounded="lg"
            shadow="sm"
            bg={chargeBoxBg}
            borderColor={chargeBoxBorder}
          >
            <Text fontWeight="semibold" mb={3} color={chargeTitleColor} fontSize="lg">
              Tow/Hook Fee
            </Text>
            <Text fontSize="sm" color={chargeTextColor} mb={3}>
              Enter the tow/hook fee for this consent-based tow request.
            </Text>
            <InputComponentControlled
              name="charges.consentTowFee"
              label="Tow/Hook Fee ($)"
              type="number"
              placeholder="Enter fee amount"
            />
          </Box>

          <Box border={`1px solid ${dividerColor}`} />

          <HStack>
            <InputComponentControlled 
              key={`total${time}`} 
              name="charges.subTotal" 
              label="Total" 
              readOnly 
            />
          </HStack>
        </VStack>
      </FormSection>
    );
  }

  // For PPI tows, show the full charges grid
  return (
    <FormSection title="Charges" icon={Receipt} onSubmit={onSubmit} hasSubmitButton={selectedJurisdiction?.value}>
      {self?.userType.includes('tow-company') &&
        towRequest?.status !== 'COMPLETED' &&
        id !== 'new' &&
        towRequest?.status !== 'CANCELLED' && (
          <Box my={3}>
            <SelectJurisdiction
              defaultValue={{ label: watch('jurisdiction'), value: watch('jurisdiction') }}
              height="46px"
              label="Select Jurisdiction"
              onChange={handleJurisdictionChange}
              setAllLoaded={setAllLoaded}
            />
          </Box>
        )}

      <Grid hidden={!allLoaded} templateColumns={{ base: '1fr', md: isInModal ? '1fr' : 'repeat(2, 1fr)' }} gap={6}>
        {[
          'unloadedEnrouteMileage',
          'loadedHookedMileage',
          'impoundFee',
          'privatePropertyTowFee',
          'notificationFee',
          'dailyImpoundRate',
        ].map((charge, index) => {
          const qty = watch(`charges.${charge}.quantity`);
          const price = watch(`charges.${charge}.price`);
          const total = calculatedCharges?.[charge]?.total || 0;

          return (
            <Box
              key={charge}
              p={3}
              borderWidth="1px"
              rounded="lg"
              shadow="xs"
              bg={chargeBoxBg}
              borderColor={chargeBoxBorder}
            >
              <Text fontWeight="semibold" mb={2} textTransform="capitalize" color={chargeTitleColor}>
                {charge.replace(/([A-Z])/g, ' $1')}
              </Text>
              <HStack gap={2}>
                <InputComponentControlled
                  key={`charges.${charge}.quantity${time}`}
                  name={`charges.${charge}.quantity`}
                  label="Quantity"
                  readOnly
                />
                <InputComponentControlled
                  key={`charges.${charge}.price${time}`}
                  name={`charges.${charge}.price`}
                  label="Price"
                  readOnly
                />
              </HStack>
              <Text fontSize="sm" mt={2} color={chargeTextColor}>
                {qty ? `${qty} × ` : ''}
                {price ? `$${price}` : ''}
                {total ? (
                  <Text as="span" fontWeight="bold" color={totalTextColor}>
                    {' '}
                    = ${total}
                  </Text>
                ) : null}
              </Text>
            </Box>
          );
        })}
      </Grid>

      <Box border={`1px solid ${dividerColor}`} my={4} />

      <HStack>
        <InputComponentControlled key={`total${time}`} name={`charges.subTotal`} label="Sub total" />
      </HStack>
    </FormSection>
  );
};
