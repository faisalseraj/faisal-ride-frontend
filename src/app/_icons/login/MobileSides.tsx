import { Image } from '@chakra-ui/react';

export const MobileLoginLeftSide = () => {
  return (
    <Image
      src="/images/login/mobile/left.svg"
      alt="left"
    //   width={{ md: '60px', base: '44px' }}
    //   height={{ md: '60px', base: '44px' }}
    />
  );
};
export const MobileLoginRightSide = () => {
  return (
    <Image
      src="/images/login/mobile/right.svg"
      alt="right"
    //   width={{ md: '60px', base: '44px' }}
    //   height={{ md: '60px', base: '44px' }}
    />
  );
};
export const MobileLoginTopSide = () => {
  return (
    <Image
      src="/images/login/mobile/top.svg"
      alt="top"
      width={"100vw"}
      height={"25vh"}
      // width={'100%'}
    //   height={{ md: '60px', base: '44px' }}
    />
  );
};

export const MobileLoginBottomSide = () => {
  return (
    <Image
      src="/images/login/mobile/bottom.svg"
      alt="bottom"
      width={"100vw"}
      height={"45vh"}
    />
  );
};
