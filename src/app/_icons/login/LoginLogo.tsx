import { Image } from '@chakra-ui/react';
import { logoURL } from './Admin';

export const LoginLogo = () => {
  return (
    <Image
      src={`${logoURL('Loginlogo.svg')}`}
      alt="bottom"
      width={{ md: '420px', base: '200px' }}
      height={{ md: '180px', base: '85px' }}
    />
  );
};

export const VehicleIcon = () => {
  return <Image src={`${logoURL('vehicle.svg')}`} alt="bottom" />;
};
