import { Image } from '@chakra-ui/react';
import { logoURL } from './Admin';

export const PartnerLoginLogo = () => {
  return (
    <Image
      src={`${logoURL('logo-red.svg')}`}
      alt="partner logo"
      width={{ md: '300px', base: '200px' }}
      height={{ md: '84px', base: '85px' }}
    />
  );
};

export const PartnerPlay = () => {
  return (
    <Image
      src="/images/play.svg"
      alt="play"
      // width={{ md: '420px', base: '200px' }}
      // height={{ md: '180px', base: '85px' }}
    />
  );
};

export const CustomerSupport = () => {
  return (
    <Image
      src="/images/customer-support.svg"
      alt="customer support"
      // width={{ md: '420px', base: '200px' }}
      // height={{ md: '180px', base: '85px' }}
    />
  );
};

export const PartnerChat = () => {
  return (
    <Image
      src="/images/partner-chat.svg"
      alt="chat"
      // width={{ md: '420px', base: '200px' }}
      // height={{ md: '180px', base: '85px' }}
    />
  );
};

export const PartnerLanguageChange = () => {
  return (
    <Image
      src="/images/partner-language.svg"
      alt="chat"
      // width={{ md: '420px', base: '200px' }}
      // height={{ md: '180px', base: '85px' }}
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
