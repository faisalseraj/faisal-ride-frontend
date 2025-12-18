import { Image } from '@chakra-ui/react';
export const logoURL = (url: string) =>
  `/images/logos/${url}`;
export const AdminLoginLogo = () => {
  return (
    <Image
      src={`${logoURL('faisal_ride_logo_2.svg')}`}
      alt="Logo goes here"
      width={{ md: '600px', base: '150px' }}
      height={{ md: '100px', base: '100px' }}
    />
  );
};

export const AdminMenuLogo = () => {
  return (
    <Image
      src={`${logoURL('logo.svg')}`}
      alt="Logo goes here"
      width={{ md: '60px', base: '50px' }}
      height={{ md: '30px', base: '30px' }}
    />
  );
};

export const AdminLoginBackground = () => {
  return (
    <Image
      src="/images/login/admin/adminLoginBackground.svg"
      alt="bottom"
      // width={{ md: '420px', base: '200px' }}
      // height={{ md: '180px', base: '85px' }}
    />
  );
};

export const AdminLogoBlue = () => {
  return (
    <Image
      src={`${logoURL('HQ-logo.svg')}`}
      alt="bottom"
      // width={{ md: '420px', base: '200px' }}
      // height={{ md: '180px', base: '85px' }}
    />
  );
};
