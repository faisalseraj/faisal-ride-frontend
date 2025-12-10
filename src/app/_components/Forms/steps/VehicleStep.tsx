'use client';

import { Box, Grid, VStack } from '@chakra-ui/react';

import { Car } from 'lucide-react';
import ColorSelect from '../../Shared/SelectVehicleColor';
import { FormSection } from './shared/FormSection';
import InputComponentControlled from '@/components/Inputs/CustomInputFieldControlled';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useDecodeVINNumber } from '@/app/_hooks/useAIOCR';
import { useFormContext } from 'react-hook-form';
import { useHandleVINCrop } from '@/app/_hooks/useLicensePlateCrop';
import { useIsFieldEditable } from './shared/useIsFieldEditable';
import { useState } from 'react';

export const VehicleStep = ({ isInModal = false, onSubmit }: { isInModal?: boolean; onSubmit?: (data: any) => void | Promise<void> }) => {
  const [time, setTime] = useState(() => Date.now());

  const { watch, setValue } = useFormContext();
  const { isDecoding } = useDecodeVINNumber(watch('vin'), setTime as any, setValue, !watch('vehicleYear'));
  const hasKeys = watch('hasKeys');

  const { onFileUploadCompleteVin, isExtractingVin, file } = useHandleVINCrop();
  const { isEditable } = useIsFieldEditable();

  const keysBoxBg = useColorModeValue('gray.50', 'gray.700');
  const keysBoxBorder = useColorModeValue('gray.200', 'gray.600');

  return (
    <FormSection title="Vehicle Details" icon={Car} hasSubmitButton={isInModal} onSubmit={onSubmit}>
      <VStack gap={4}>
        <InputComponentControlled
          name="vin"
          label="VIN"
          placeholder="Scan or enter VIN"
          type="camera"
          required
          isLoading={isExtractingVin}
          onFileUploadComplete={onFileUploadCompleteVin}
          readOnly={isEditable('vin')}
        />
      </VStack>
      <Grid width={'100%'} templateColumns={{ base: '1fr', md: isInModal ? '1fr' : 'repeat(3, 1fr)' }} gap={6}>
        <InputComponentControlled
          isLoading={isDecoding}
          key={`vehicleYear-${time}`}
          name="vehicleYear"
          label="Year"
          placeholder="Year (auto-populated from VIN, but can be edited)"
          readOnly={isEditable('vehicleYear')}
        />
        <InputComponentControlled
          isLoading={isDecoding}
          key={`vehicleMake-${time}`}
          name="vehicleMake"
          label="Make"
          placeholder="Make (auto-populated from VIN, but can be edited)"
          readOnly={isEditable('vehicleMake')}
        />
        <InputComponentControlled
          isLoading={isDecoding}
          key={`vehicleModel-${time}`}
          name="vehicleModel"
          label="Model"
          placeholder="Model (auto-populated from VIN, but can be edited)"
          readOnly={isEditable('vehicleModel')}
        />
        <ColorSelect
          onChange={(value: any) => {
            setValue('vehicleColor', value.value);
          }}
          key={`vehicleColor-${time}`}
          readOnly={isEditable('vehicleColor')}
          label="Vehicle Color"
          placeholder="Vehicle Color (auto-populated from VIN, but can be edited)"
        />
        <InputComponentControlled
          readOnly={isEditable('vehicleType')}
          isLoading={isDecoding}
          key={`vehicleType-${time}`}
          name="vehicleType"
          label="Type"
          placeholder="Type (auto-populated from VIN, but can be edited)"
        />
        <InputComponentControlled
          isLoading={isDecoding}
          readOnly={isEditable('driveType')}
          name="driveType"
          key={`driveType-${time}`}
          label="Drive Type"
          placeholder="Drive Type (auto-populated from VIN, but can be edited)"
        />
        <InputComponentControlled
          isLoading={isDecoding}
          readOnly={isEditable('odometer')}
          name="odometer"
          label="Odometer"
          placeholder="Odometer "
        />
        <InputComponentControlled
          isLoading={isDecoding}
          readOnly={isEditable('stockNumber')}
          name="stockNumber"
          label="Stock Number"
          placeholder="Stock Number "
        />
      </Grid>
      <Box mt={4} p={4} bg={keysBoxBg} rounded="md" borderWidth="1px" borderColor={keysBoxBorder}>
        <InputComponentControlled label="Has Keys" name="hasKeys" type="switch" />
        {hasKeys && (
          <Box mt={2} pl={6}>
            <InputComponentControlled name="keysLocation" label="Keys Location" />
          </Box>
        )}
      </Box>
    </FormSection>
  );
};
