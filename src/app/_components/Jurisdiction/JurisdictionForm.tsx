'use client';

import { Box, Button, IconButton, SimpleGrid } from '@chakra-ui/react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { IJurisdiction, createJurisdiction, updateJurisdiction } from '@/app/_services/jurisdiction.service';
import { JurisdictionFormValues, jurisdictionSchema } from '@/app/_validators/jurisdiction.validation';
import React, { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import BaseMap from '../maps/BaseMap';
import ButtonComponent from '@/components/Buttons/Button';
import { Edit } from 'lucide-react';
import InputComponentControlled from '@/components/Inputs/CustomInputFieldControlled';
import { MainFooter } from '@/components/Modal/DialogComponent';
import { MarkerF } from '@react-google-maps/api';
import { SearchBox } from '../maps/SearchBox';
import SingleClickLocationModule from '../maps/SingleLocationModule';
import { omit } from 'lodash';
import { resolveAddress } from '../maps/ClickLocationModule';
import { toaster } from '@/components/ui/toaster';
import { yupResolver } from '@hookform/resolvers/yup';

interface JurisdictionFormProps {
  jurisdictionId?: string;
  defaultValues?: Partial<IJurisdiction>;
  onSuccess?: () => void;
}

interface JurisdictionFormProps {
  jurisdictionId?: string;
  defaultValues?: Partial<IJurisdiction>;
  onSuccess?: () => void;
}

export const JurisdictionForm = ({ jurisdictionId, defaultValues, onSuccess }: JurisdictionFormProps) => {
  const queryClient = useQueryClient();
  const [time, setTime] = useState(Date.now());
  const [isReady, setIsReady] = useState(false);
  const methods = useForm<JurisdictionFormValues>({
    resolver: yupResolver(jurisdictionSchema),
    defaultValues: defaultValues || {
      name: '',
      description: '',
      city: '',
      state: '',
      zip: '',
      county: '',
      lat: 0,
      lng: 0,
      chargesUpdatedAt: null,
      isVerified: false,
      charges: {
        unloadedEnrouteMileage: 0,
        loadedHookedMileage: 0,
        impoundFee: 0,
        privatePropertyTowFee: 0,
        notificationFee: 0,
        dailyImpoundRate: 0,
      },
    },
  } as any);

  const { setValue, reset, getValues, watch } = methods;
  const lat = watch('lat');
  const lng = watch('lng');
  const [locationLocked, setLocationLocked] = useState(jurisdictionId !== undefined);

  // === Default to user location
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (!jurisdictionId && lat === 0 && lng === 0) {
      timer = setTimeout(async () => {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            setValue('lat', pos.coords.latitude);
            setValue('lng', pos.coords.longitude);
            resolveAddress({ lat: pos?.coords?.latitude, lng: pos?.coords?.longitude }, 'pickup', (_: any, data: any) => {
              setTime(Date.now());
              setIsReady(true);
              reset({
                ...getValues(),
                city: data.city,
                state: data.state,
                zip: data.zip,
                county: data.county,
              });
            });
          },
          (err) => console.warn('Geolocation error', err),
          { enableHighAccuracy: true }
        );
      }, 5000);
    }
    setIsReady(true);

    return () => clearTimeout(timer);
  }, [jurisdictionId, lat, lng, setValue]);

  const mutation = useMutation({
    mutationFn: (data: any) => {
      return jurisdictionId
        ? updateJurisdiction(jurisdictionId, omit(data, '_id', 'createdAt', 'updatedAt', '__v', 'radius'))
        : createJurisdiction(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jurisdictions'] });
      toaster.create({
        type: 'success',
        title: jurisdictionId ? 'Jurisdiction updated successfully' : 'Jurisdiction created successfully',
      });
      if (onSuccess) onSuccess();
    },
    onError: (error) => {
      toaster.create({
        type: 'error',
        title: error?.message,
      });
    },
  });

  const onSubmit = methods.handleSubmit((data) => {
    mutation.mutate(data);
  });

  const handleClick = (e: google.maps.MapMouseEvent) => {
    if (locationLocked) {
      toaster.create({
        type: 'warning',
        title: 'Location locked, Click on the edit to unlock and edit location',
      });
    }
    if (!e.latLng || locationLocked) return;
    const loc = e.latLng.toJSON();
    setValue('lat', loc.lat);
    setValue('lng', loc.lng);
    resolveAddress(loc, 'pickup', (_: any, data: any) => {
      setTime(Date.now());

      reset({
        ...getValues(),
        city: data.city,
        state: data.state,
        zip: data.zip,
        county: data.county,
      });
    });
  };

  const handlePlaceChanged = React.useCallback(
    (latLng: google.maps.LatLngLiteral, address: any) => {
      setValue('lat', latLng.lat);
      setValue('lng', latLng.lng);
      resolveAddress(latLng, 'pickup', (_: any, data: any) => {
        setTime(Date.now());

        reset({
          ...getValues(),
          city: data.city,
          state: data.state,
          zip: data.zip,
          county: data.county,
        });
      });
    },
    [defaultValues]
  );
  return (
    <FormProvider {...methods}>
      <form onSubmit={onSubmit} className="space-y-4">
        <Box style={{ position: 'relative' }}>
          {!isReady ? (
            <Box position={'absolute'} bg="orange" borderRadius={'4px'} p={'8px'} top={0} zIndex={999999999}>
              Loading ...
            </Box>
          ) : null}
          <BaseMap height="180px" onClick={handleClick} current={{ lat, lng }}>
            <SearchBox style={{top: -20}} onPlaceSelected={handlePlaceChanged} />
            <MarkerF position={{ lat: Number(lat), lng: Number(lng) }} label="A" />
          </BaseMap>
          <IconButton
            aria-label="Edit location"
            size="sm"
            position="absolute"
            bottom="2"
            zIndex={9999}
            right="2"
            bg="white"
            onClick={() => setLocationLocked(false)}
          >
            <Edit />
          </IconButton>
        </Box>
        <SimpleGrid columns={{ base: 2, md: 4 }} gap={4}>
          <InputComponentControlled key={`city-${time}`} name="city" label="City" />
          <InputComponentControlled key={`state-${time}`} name="state" label="State" />
          <InputComponentControlled key={`zip-${time}`} name="zip" label="Zip" />
          <InputComponentControlled key={`county-${time}`} name="county" label="county" />
        </SimpleGrid>
        <SimpleGrid columns={{ base: 1, md: 2 }} gap={4}>
          <InputComponentControlled name="name" label="Name" />
          <InputComponentControlled name="description" label="Description" />
        </SimpleGrid>

        <SimpleGrid columns={{ base: 1, md: 2 }} gap={4}>
          <InputComponentControlled name="chargesUpdatedAt" label="Charges Updated At" type="date" />
          <InputComponentControlled name="isVerified" label="Verified" type="switch" />
        </SimpleGrid>

        <SimpleGrid columns={{ base: 2, md: 3 }} gap={4}>
          <InputComponentControlled
            name="charges.unloadedEnrouteMileage"
            label="Unloaded Enroute Mileage"
            type="number"
            isDecimal
          />
          <InputComponentControlled
            name="charges.loadedHookedMileage"
            label="Loaded Hooked Mileage"
            type="number"
            isDecimal
          />
          <InputComponentControlled name="charges.impoundFee" label="Impound Fee" type="number" isDecimal />
          <InputComponentControlled
            name="charges.privatePropertyTowFee"
            label="Private Property Tow Fee"
            type="number"
            isDecimal
          />
          <InputComponentControlled name="charges.notificationFee" label="Notification Fee" type="number" isDecimal />
          <InputComponentControlled name="charges.dailyImpoundRate" label="Daily Impound Rate" type="number" isDecimal />
        </SimpleGrid>

        <MainFooter>
          <ButtonComponent type="submit" isLoading={mutation.isPending}>
            {jurisdictionId ? 'Update' : 'Create'}
          </ButtonComponent>
        </MainFooter>
      </form>
    </FormProvider>
  );
};
