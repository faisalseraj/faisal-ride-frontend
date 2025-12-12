'use client';

import { Box, Grid, GridItem } from '@chakra-ui/react';
import { Info, Lightbulb } from 'lucide-react';

import { FormSection } from './shared/FormSection';
import InputComponentControlled from '@/components/Inputs/CustomInputFieldControlled';
import React from 'react';
import { useFormContext } from 'react-hook-form';
import { useGetNextInvoiceNumber } from '@/app/_hooks/useAIOCR';
import { useIsFieldEditable } from './shared/useIsFieldEditable';
import { useSelf } from '@/app/_hooks/useSelf';

export const AdditionalInfoStep = () => {
  const { self } = useSelf();
  const { setValue, watch } = useFormContext();
  const { isFetchingInvoiceNumber } = useGetNextInvoiceNumber(setValue, watch('invoiceNumber'));
  const { isEditable } = useIsFieldEditable();

  return (
    <>
      <FormSection title="Additional Info" icon={Info}>
        <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)' }} gap={6}>
          <InputComponentControlled
            isLoading={isFetchingInvoiceNumber}
            readOnly
            name="invoiceNumber"
            label="Invoice Number"
          />
          {self?.userType === 'parking-spaces-provider-owner' ? null : (
            <>
              <InputComponentControlled name="driverBadgeNumber" label="Driver Badge Number" />
              <InputComponentControlled name="truckNumber" label="Truck Number" />
              <InputComponentControlled name="eta" label="ETA" type="date-time" />
            </>
          )}
        </Grid>
      </FormSection>
      <Box my={2} />
      {/* === Section 6: Notes & Dates === */}
      {self?.userType === 'parking-spaces-provider-owner' ? null : (
        <>
          <FormSection title="Notes & Dates" icon={Lightbulb}>
            <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)' }} gap={6}>
              <InputComponentControlled name="impoundDate" label="Impound Date" type="date-time" />
              <InputComponentControlled name="inventoryDate" label="Inventory Date" type="date-time" />
              <InputComponentControlled name="vehicleSecuredDate" label="Vehicle Secured Date" type="date-time" />
              <InputComponentControlled name="gateCode" label="Gate Code" />
              <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)' }} gap={6}>
                <GridItem colSpan={2}>
                  <InputComponentControlled name="accountNotes" label="Account Notes" />
                  <InputComponentControlled name="impoundNotes" label="Impound Notes" />
                </GridItem>
              </Grid>
            </Grid>
          </FormSection>
        </>
      )}
    </>
  );
};
