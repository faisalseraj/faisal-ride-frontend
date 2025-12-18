import { Image } from '@chakra-ui/react';
import { logoURL } from './Admin';

export const LoginLogo = () => {
  return (
    <Image
      src={`${logoURL('faisal_ride_logo_3.svg')}`}
      alt="bottom"
      width={{ md: '420px', base: '200px' }}
      height={{ md: '180px', base: '85px' }}
    />
  );
};

export const VehicleIcon = () => {
  return <Image src={`${logoURL('vehicle.svg')}`} alt="bottom" />;
};
