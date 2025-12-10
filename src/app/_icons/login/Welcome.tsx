import { Image } from '@chakra-ui/react';
import { logoURL } from './Admin';

export const Welcome = () => {
  return (
    <Image
      src={`/images/welcome.svg`}
      alt="welcome"
      // width={{ md: '420px', base: '200px' }}
      // height={{ md: '180px', base: '85px' }}
    />
  );
};
