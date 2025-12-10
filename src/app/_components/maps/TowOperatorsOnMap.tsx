'use client';

import { Box, Text } from '@chakra-ui/react';
import React, { useState } from 'react';

import BaseMap from './BaseMap';
import CustomMarker from './CustomMarker';
import MultiDirectionsModule from './MultiDirectionsModule';
import { useFormContext } from 'react-hook-form';

export const LocationsOnMap = React.memo(function LocationsOnMap({ pickup, locations, onClick }: any) {
  const [activeUserLocation, setActiveUserLocation] = useState<any>();
  return (
    <BaseMap current={locations?.[0]?.position}>
      <CustomMarker position={pickup}>
        <Box p={2} bg="blue.600" rounded="md" shadow="md" display={'flex'} gap={1} alignItems={'center'}>
          <p> 📍 </p>
          <Text fontSize={'8px'} color="white" display={'flex'}>
            {' '}
            Pickup
          </Text>
        </Box>
      </CustomMarker>
      {locations?.map((loc: any) => {
        return (
          <CustomMarker key={JSON.stringify(loc.position)} position={loc.position}>
            <Box
              onClick={() => {
                onClick(loc);
                setActiveUserLocation(loc);
              }}
              p={2}
              bg="blue.600"
              rounded="md"
              shadow="md"
            >
              <Text fontSize={'8px'} color="white">
                {loc.fullName}
              </Text>
            </Box>
          </CustomMarker>
        );
      })}

      {/* Flexible directions */}
      <MultiDirectionsModule towOperatorLocation={activeUserLocation?.position} pickup={pickup} />
    </BaseMap>
  );
});
