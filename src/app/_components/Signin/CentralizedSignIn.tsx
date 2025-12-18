'use client';

import { AdminLoginLogo, AdminLogoBlue } from '@/app/_icons/login/Admin';
import {
  Box,
  Card,
  CardBody,
  CardFooter,
  Center,
  Flex,
  HStack,
  IconButton,
  Stack,
  Text,
  VStack,
  useBreakpointValue,
} from '@chakra-ui/react';
import { LoginBottomSide, LoginLeftSide, LoginRightSide, LoginTopSide } from '@/app/_icons/login/Sides';
import {
  MobileLoginBottomSide,
  MobileLoginLeftSide,
  MobileLoginRightSide,
  MobileLoginTopSide,
} from '@/app/_icons/login/MobileSides';
import React, { Fragment, useState } from 'react';

import { ArrowLeft } from 'lucide-react';
import AuthFooter from '../AuthFooter';
import Link from 'next/link';
import { LoginLogo } from '@/app/_icons/login/LoginLogo';
import { ThemeToggle } from '../ThemeToggle';
import { routes } from '@/app/_routes/routes';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useRouter } from 'next/navigation';

type CentralizedSignInProps = {
  children?: React.ReactNode;
  w: any;
  showImages?: boolean;
  onGoBack?: () => null;
  hideGoBack?: boolean;
  title?: string;
  subTitle?: string;
  cardTitle?: string;
  hidePartnerLogin?: boolean;
  noWelcome?: boolean;
  cardSubtitle?: any;
  errorMessage?: string | undefined;
  showCardLogo?: boolean;
};

export const FullScreen: any = ({ children, w, onGoBack, hideGoBack = false, title }: CentralizedSignInProps) => {
  return (
    <Box
      layerStyle="section"
      overflowY="auto"
      overflowX="hidden"
      h={'95vh'}
      m={{ md: 4, base: 0 }}
      css={{
        '&::-webkit-scrollbar': {
          width: '8px',
        },
        '&::-webkit-scrollbar-track': {
          background: 'transparent',
        },
        '&::-webkit-scrollbar-thumb': {
          background: 'rgba(0, 0, 0, 0.2)',
          borderRadius: '4px',
        },
        '&::-webkit-scrollbar-thumb:hover': {
          background: 'rgba(0, 0, 0, 0.3)',
        },
      }}
      // flexDirection={{ base: 'column', md: 'row' }}
    >
      {/* <Logo /> */}
      <Box mt={4} />
      <Flex alignItems={'flex-start'}>
        {hideGoBack ? null : (
          <IconButton aria-label="gotoLogin" onClick={onGoBack}>
            <ArrowLeft />
          </IconButton>
        )}
        <Text fontSize={'24px'} fontWeight={700} display={'inline-block'}>
          {title}
        </Text>
      </Flex>

      <Center>
        <Box px={{ base: 4, md: 10 }} py={{ base: 10, md: 14 }} w={w ?? 600}>
          {children}
        </Box>
      </Center>
    </Box>
  );
};

export const NewFullScreen: any = ({ children, w, showImages }: CentralizedSignInProps) => {
  const isMobile = useBreakpointValue({ md: 'desktop', base: 'mobile' }) === 'mobile';

  return (
    <Box
      layerStyle="section"
      overflow="hidden"
      h={'100vh'}
      borderRadius={0}
      w={'100vw'}
      m={0}
      position={'relative'}
      // m={{ md: 4, base: 0 }}
      // flexDirection={{ base: 'column', md: 'row' }}
    >
      {showImages ? (
        isMobile ? (
          <Fragment>
            <Box pos={'absolute'} left={{ md: '37%', base: '22vw' }} top={{ md: 16, base: 8 }} zIndex={2}>
              <LoginLogo />
            </Box>
            <Box pos={'absolute'} left={0} top={0} zIndex={1}>
              <MobileLoginTopSide />
            </Box>
            <Box pos={'absolute'} left={0} top={0} zIndex={1}>
              <MobileLoginLeftSide />
            </Box>
            <Box pos={'absolute'} right={0} top={0} zIndex={1}>
              <MobileLoginRightSide />
            </Box>

            <Box pos={'absolute'} bottom={0} left={0} zIndex={0}>
              <MobileLoginBottomSide />
            </Box>
          </Fragment>
        ) : (
          <Fragment>
            <Box pos={'absolute'} left={'37%'} top={16} zIndex={2}>
              <LoginLogo />
            </Box>
            <Box pos={'absolute'} left={0} top={0} zIndex={1}>
              <LoginTopSide />
            </Box>
            <Box pos={'absolute'} left={0} top={0} zIndex={1}>
              <LoginLeftSide />
            </Box>
            <Box pos={'absolute'} right={0} top={0} zIndex={1}>
              <LoginRightSide />
            </Box>

            <Box pos={'absolute'} bottom={0} left={0} zIndex={0}>
              <LoginBottomSide />
            </Box>
          </Fragment>
        )
      ) : null}

      <Center mt={10}>
        <Box zIndex={111} px={{ base: 4, md: 10 }} py={{ base: 10, md: 14 }} w={w ?? 600}>
          {children}
        </Box>
      </Center>
    </Box>
  );
};

export const AdminAuthScreen: any = ({
  children,
  title,
  subTitle,
  cardTitle,
  noWelcome,
  cardSubtitle,
  onGoBack,
  errorMessage,
  showCardLogo,
  w,
}: CentralizedSignInProps) => {
  const platform = useBreakpointValue({ md: 'desktop', base: 'mobile' });
  const router = useRouter();
  // Theme-aware colors
  const pageBg = useColorModeValue(
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'radial-gradient(circle at top, #2c3e50 0%, #34495e 40%, #2f3640 100%)'
  );
  const cardBg = useColorModeValue('rgba(255, 255, 255, 0.95)', 'rgba(45, 55, 72, 0.95)');
  const cardBorder = useColorModeValue('rgba(0, 0, 0, 0.1)', 'rgba(255, 255, 255, 0.1)');
  const titleColor = useColorModeValue('gray.800', 'white');
  const subtitleColor = useColorModeValue('gray.600', 'gray.300');
  const cardTitleColor = useColorModeValue('gray.800', 'gray.200');
  const welcomeTextColor = useColorModeValue('gray.600', 'gray.400');
  const backButtonColor = useColorModeValue('gray.700', 'gray.300');
  const cardShadow = useColorModeValue(
    `linear-gradient(
      to bottom,
      rgba(241, 180, 255, 1) 0%,      /* Soft lavender */
      rgba(210, 90, 90, 0.8) 20%,   /* Light peach */
      rgba(245, 245, 245, 1) 100%     /* Light gray */
    )`,
    `linear-gradient(
      to bottom,
      rgba(30, 30, 30, 0.9) 0%,      /* Dark overlay */
      rgba(20, 20, 20, 0.8) 20%,     /* Darker overlay */
      rgba(10, 10, 10, 0.9) 100%     /* Darkest overlay */
    )`
  );
  const boxShadow = useColorModeValue('0 4px 20px rgba(0,0,0,0.1)', '0 4px 20px rgba(0,0,0,0.3)');
  return (
    <Box
      layerStyle="section"
      overflow="hidden"
      h={'100vh'}
      borderRadius={0}
      w={'100vw'}
      m={0}
      bgSize="cover"
      position={'relative'}
      background={pageBg}
    >
      <Box
        position="absolute"
        top={0}
        left={0}
        width="100%"
        height="100%"
        zIndex={0}
        p={'0px!important'}
        background={{
          md: 'none',
          base: cardShadow,
        }}
      />

      <HStack zIndex={1} position={'relative'} p={'0px!important'} m={'0px!important'}>
        <Box width={{ md: '50%', base: 0 }} display={{ md: 'inline-flex', base: 'none' }} height={'100vh'} p={'0!important'}>
          <Center>
            <Box width={'70%'} mt={24} height={'80vh'}>
              <Box>
                <Link href={'/'}>
                  <Text as="a" color={'brand.main'} cursor={'pointer'}>
                    <AdminLoginLogo />
                  </Text>
                </Link>
              </Box>
              <Box mt={48}>
                <Text fontSize={['26px', '36px', '42px']} color={titleColor} lineHeight={'51.14px'} fontWeight={600}>
                  {title}
                </Text>
                <Text fontSize={18} color={subtitleColor} mt={4}>
                  {subTitle}
                </Text>
              </Box>
            </Box>
          </Center>
        </Box>
        <Stack margin={'0px!important'} w={{ md: '40%', base: '100%' }} height={'100vh'} justifyContent={'flex-end'}>
          <Center alignItems={'flex-end'}>
            <Box
              // mt={{ md: 16, base: 0 }}
              zIndex={111}
              px={{ base: 0, md: 8 }}
              w={{ md: '90%', base: '100%' }}
              // w={{md: 'auto', base:'388px'}}
            >
              <VStack
                // spacing={8}
                align="stretch"
                justifyContent={'space-between'}
              >
                <Card.Root
                  position={'relative'}
                  w={{ md: '100%', base: '100vw' }}
                  minH={{ md: '85vh', base: '90vh' }}
                  bg={cardBg}
                  border={`1px solid ${cardBorder}`}
                  boxShadow={boxShadow}
                  borderRadius={16}
                  borderBottomLeftRadius={0}
                  borderBottomRightRadius={0}
                >
                  <CardBody p={{ md: '2rem', base: 4 }}>
                    <HStack zIndex={99999999} alignItems={'center'} w="100%" justifyContent={'space-between'}>
                      <IconButton onClick={() => {router.back()}}>
                        <ArrowLeft />
                        <Text ml={2}>Back</Text>
                      </IconButton>
                      {/* Theme Toggle */}
                      <ThemeToggle />
                    </HStack>
                    <VStack
                      justifyContent={'flex-start'}
                      alignItems={'flex-start'}
                      flexDirection={{ md: onGoBack ? 'row' : 'column', base: 'row' }}
                      // spacing={0}
                      mb={8}
                      gap={2}
                      position={'relative'}
                    >
                      {onGoBack ? (
                        <IconButton
                          p={'0px!important'}
                          size={{ md: 'lg', base: '2xs' }}
                          aria-label="gotoLogin"
                          variant={'ghost'}
                          onClick={onGoBack}
                          color={backButtonColor}
                        >
                          <ArrowLeft />
                        </IconButton>
                      ) : null}
                      {noWelcome ? null : (
                        <Text
                          display={{ md: 'inline-block', base: 'none' }}
                          color={welcomeTextColor}
                          fontSize={'14px'}
                          fontWeight={400}
                        >
                          Welcome{' '}
                        </Text>
                      )}
                      {/* </HStack> */}

                      <VStack>
                        {platform === 'mobile' && showCardLogo ? (
                          <AdminLogoBlue />
                        ) : (
                          <Text color={cardTitleColor} fontSize={{ md: 28, base: 20 }} fontWeight={600}>
                            {cardTitle}
                          </Text>
                        )}
                        {cardSubtitle}
                      </VStack>
                    </VStack>

                    {children}
                  </CardBody>

                  <CardFooter p={0}>
                    <AuthFooter showThemeToggle={false} />
                  </CardFooter>
                </Card.Root>
              </VStack>
            </Box>
          </Center>
        </Stack>
      </HStack>
    </Box>
  );
};

export const CentralizedSignIn = ({ children }: CentralizedSignInProps) => {
  return (
    <Center>
      <Flex
        layerStyle="section"
        px={0}
        py={0}
        overflow="hidden"
        flexDirection={{ base: 'column', md: 'row' }}
        // w={600}
        background={`radial-gradient(
          circle at center,
         rgba(200, 180, 255, 1) 0%,      /* Soft lavender */
          rgba(255, 200, 200, 0.8) 50%,   /* Light peach */
          rgba(245, 245, 245, 1) 100%        /* Dark gray */
      )`}
      >
        <Box px={{ base: 4, md: 10 }} py={{ base: 10, md: 14 }} width="100%">
          {children}
        </Box>
      </Flex>
    </Center>
  );
};

export const GalleryPresentation: any = ({ children }: CentralizedSignInProps) => {
  const [image] = useState(`http://localhost:3001/images/login/background_web_7.png`);

  return (
    <Box
      layerStyle="section"
      overflow="hidden"
      h={'100vh'}
      borderRadius={0}
      w={'100vw'}
      m={0}
      p={'0px!important'}
      position={'relative'}
      bgSize="cover"
      // bgPosition="center"
      bgImage={image}
    >
      {children}
    </Box>
  );
};

export const GalleryPresentationNew: any = ({ children, gallery, opacity = 0.7 }: any) => {
  const [image] = useState(`http://localhost:3001/images/login/background_web_7.png`);

  const { coverImage } = gallery?.business ?? {};

  return (
    <Box position={'relative'}>
      <Box
        layerStyle="section"
        overflow="hidden"
        h={'100vh'}
        borderRadius={0}
        w={'100vw'}
        m={0}
        p={'0px!important'}
        position={'relative'}
        className="gallery__presentation__container"
      >
        {/* <QRCodePreview {...gallery} /> */}
        <Box
          layerStyle="section"
          overflow="hidden"
          h={'100vh'}
          borderRadius={0}
          w={'100vw'}
          m={0}
          bgSize="cover"
          bgImage={coverImage || image}
          position={'absolute'}
          top={0}
          left={0}
          opacity={opacity}
          p={'0px!important'}
        ></Box>{' '}
        {children}
      </Box>
    </Box>
  );
};
