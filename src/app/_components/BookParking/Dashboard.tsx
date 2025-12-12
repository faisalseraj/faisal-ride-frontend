import {
  BarLoader,
  BeatLoader,
  BounceLoader,
  CircleLoader,
  ClimbingBoxLoader,
  ClipLoader,
  ClockLoader,
  DotLoader,
  FadeLoader,
  GridLoader,
  HashLoader,
  MoonLoader,
  PacmanLoader,
  PropagateLoader,
  PuffLoader,
  PulseLoader,
  RingLoader,
  RiseLoader,
  RotateLoader,
  ScaleLoader,
  SkewLoader,
  SquareLoader,
  SyncLoader,
} from 'react-spinners';
import { Box, HStack, Heading, VStack, Wrap } from '@chakra-ui/react';

import { ParkingSpaceProviderQrCode } from './ParkingSpaceProviderQrCode';
import { useSelf } from '@/app/_hooks/useSelf';

export const ParkingSpaceProviderDashboard = () => {
  const { self } = useSelf();
  const allLoaders = [
    BeatLoader,
    BounceLoader,
    BarLoader,
    CircleLoader,
    ClimbingBoxLoader,
    DotLoader,
    FadeLoader,
    GridLoader,
    HashLoader,
    MoonLoader,
    PacmanLoader,
    PulseLoader,
    RingLoader,
    ScaleLoader,
    SyncLoader,
    ClipLoader,
    ClockLoader,
    PropagateLoader,
    SquareLoader,
    PuffLoader,
    RiseLoader,
    RotateLoader,
    SkewLoader,
  ];
  return (
    <Box p={8}>
      {/* <Wrap gap={8}>
        {allLoaders.map((Loader) => (
          <VStack gap={8}>
            {Loader.name}
            <Loader />
          </VStack>
        ))}
      </Wrap> */}

      <ParkingSpaceProviderQrCode id={self?.id!} />
    </Box>
  );
};
