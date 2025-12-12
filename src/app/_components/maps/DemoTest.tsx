'use client';

import { Box, Text, VStack } from '@chakra-ui/react';

import EnhancedTowRequestMap from './EnhancedTowRequestMap';
import React from 'react';

// Test component to verify the demo functionality
export default function DemoTest() {
  // Mock tow request data for testing
  const mockTowRequest = {
    status: 'ACCEPTED', // This will enable the live location marker (can be 'ACCEPTED' or 'IN_PROGRESS')
    location: {
      lat: 34.74146150705737,
      lng: 72.42874090359842,
    },
    destination: {
      lat: 34.82426991249458,
      lng: 72.35068111572267,
    },
    towOperatorLocation: {
      lat: 34.94153975999998,
      lng: 72.42874144999999,
    },
    liveLocation: {
      lat: 34.94153975999998,
      lng: 72.42874144999999,
    },
  };

  return (
    <VStack gap={4} align="stretch" p={4}>
      <Box>
        <Text fontSize="lg" fontWeight="bold" mb={2}>
          Tow Operator Demo Test
        </Text>
        <Text fontSize="sm" color="gray.600">
          This component tests the demo functionality. The demo controls will only appear when 
          NEXT_PUBLIC_SERVER_TYPE is set to 'LOCAL' or 'TESTING'.
        </Text>
      </Box>
      
      <EnhancedTowRequestMap
        towRequest={mockTowRequest}
        showLiveLocation={true}
        height="500px"
      />
    </VStack>
  );
}
