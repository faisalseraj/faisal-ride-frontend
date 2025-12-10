'use client';

import {
  Box,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Container,
  Grid,
  HStack,
  Heading,
  Icon,
  Link,
  List,
  Spinner,
  Text,
  VStack,
  useDisclosure,
} from '@chakra-ui/react';
import { Check, CreditCard, Lock, LogOut, Star, Truck } from 'lucide-react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { formatBillingIntervalWithPer, formatPriceWithInterval } from '@/app/_utils/billing.utils';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import ButtonComponent from '@/components/Buttons/Button';
import { ITier } from '@/app/_services/tiers.service';
import InputComponent from '@/components/Inputs/CustomInputField';
import { clearCookies } from '@/app/_utils/clearCookies';
import { getActiveTiers } from '@/app/_services/tiers.service';
import { getCookie } from 'cookies-next/client';
import { logout } from '@/app/_services/users.service';
import { toaster } from '@/components/ui/toaster';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useRouter } from 'next/navigation';
import { useSelf } from '@/app/_hooks/useSelf';
import { useState } from 'react';
import { useSubscriptionManagement } from '@/app/_hooks/useSubscriptionManagement';

interface SubscriptionRequiredPageProps {
  staticTiers?: ITier[];
}

export const SubscriptionRequiredPage = () => {
  const { self } = useSelf();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [selectedTierId, setSelectedTierId] = useState<string>('');
  const [isTermsAccepted, setIsTermsAccepted] = useState<boolean>(false);
  const [tierToConfirm, setTierToConfirm] = useState<ITier | null>(null);
  const { open: isConfirmationOpen, onOpen: onConfirmationOpen, onClose: onConfirmationClose } = useDisclosure();

  // Theme-aware colors
  const bgColor = useColorModeValue('gray.50', 'gray.900');
  const cardBg = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.600', 'gray.300');
  const headingColor = useColorModeValue('gray.800', 'gray.100');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const accentColor = useColorModeValue('blue.500', 'blue.400');
  const premiumColor = useColorModeValue('purple.500', 'purple.400');
  const subscriptionRequiredBg = useColorModeValue('red.50', 'red.900');
  const subscriptionRequiredBorderColor = useColorModeValue('red.200', 'red.700');
  const featureBg = useColorModeValue('gray.50', 'gray.700');
  const billingInfoBg = useColorModeValue('yellow.50', 'yellow.900');
  const billingInfoBorderColor = useColorModeValue('yellow.200', 'yellow.700');
  const billingInfoIconColor = useColorModeValue('yellow.600', 'yellow.400');
  const billingInfoTextColor = useColorModeValue('yellow.800', 'yellow.200');
  const subscriptionRequiredIconColor = useColorModeValue('red.500', 'red.400');
  // Get company ID based on user type
  const companyId =
    self?.userType === 'tow-company-owner'
      ? self?.id || self?.id
      : self?.userType === 'tow-company-employee' || self?.userType === 'tow-company-manager'
      ? self?.towCompanyId
      : undefined;

  // Fetch available tiers (use static data if provided)
  const { data: apiTiers, isLoading: tiersLoading } = useQuery({
    queryKey: ['active-tiers'],
    queryFn: getActiveTiers,
    // enabled: !staticTiers,
  });

  const tiers: ITier[] = apiTiers || [];

  // Use centralized subscription management
  const { handleSubscribe, isLoading: subscriptionLoading } = useSubscriptionManagement({
    companyId,
    onSuccess: () => {
      router.push('/dashboard');
      onConfirmationClose();
    },
  });

  const handleTierSelect = (tier: ITier) => {
    setTierToConfirm(tier);
    onConfirmationOpen();
  };

  const handleConfirmSubscription = () => {
    if (!tierToConfirm) {
      toaster.create({
        title: 'Error',
        description: 'Please select a subscription plan',
        type: 'error',
        duration: 3000,
      });
      return;
    }

    if (!isTermsAccepted) {
      toaster.create({
        title: 'Error',
        description: 'Please accept the terms and conditions',
        type: 'error',
        duration: 3000,
      });
      return;
    }

    handleSubscribe(tierToConfirm.id, true, isTermsAccepted); // Use Stripe checkout
  };

  const features = [
    'Unlimited tow requests',
    'Real-time GPS tracking',
    'Advanced analytics dashboard',
    'Priority customer support',
    'Mobile app access',
    'Custom reporting tools',
  ];

  if (!tiers || tiers.length === 0) {
    return (
      <Box minH="100vh" bg={bgColor} py={20}>
        <Container maxW="7xl" px={4}>
          <VStack gap={8}>
            <Spinner size="xl" color={accentColor} />
            <Text color={textColor}>Loading subscription plans...</Text>
          </VStack>
        </Container>
      </Box>
    );
  }

  return (
    <Box minH="100vh" bg={bgColor} py={{ base: 4, sm: 8, md: 20 }} position="relative">
      {/* Logout Button - Top Right */}
      <Box position="absolute" top={{ base: 4, sm: 6 }} right={{ base: 4, sm: 6 }} zIndex={10}>
        <ButtonComponent
          variant="outline"
          colorScheme="gray"
          size={{ base: 'sm', sm: 'md' }}
          as={Link}
          href="/auth/signout"
          prefetch
          _hover={{
            transform: 'translateY(-1px)',
            boxShadow: 'lg',
          }}
          transition="all 0.2s"
        >
          <Icon as={LogOut} boxSize={{ base: 3, sm: 4 }} mr={{ base: 1, sm: 2 }} />
          Logout
        </ButtonComponent>
      </Box>

      <Container maxW="7xl" px={{ base: 2, sm: 4, md: 6 }}>
        <VStack gap={{ base: 6, sm: 8, md: 12 }} align="stretch">
          {/* Header */}
          <VStack gap={{ base: 4, sm: 6 }} textAlign="center">
            <VStack gap={{ base: 3, sm: 4 }}>
              <Box
                p={{ base: 3, sm: 4 }}
                bg={subscriptionRequiredBg}
                borderRadius="full"
                border="2px solid"
                borderColor={subscriptionRequiredBorderColor}
              >
                <Icon as={Lock} boxSize={{ base: 6, sm: 8 }} color={subscriptionRequiredIconColor} />
              </Box>
              <Heading size={{ base: 'lg', sm: 'xl', md: '2xl' }} color={headingColor}>
                Subscription Required
              </Heading>
            </VStack>

            <Text
              fontSize={{ base: 'sm', sm: 'md', md: 'lg' }}
              color={textColor}
              maxW={{ base: '100%', sm: '500px', md: '600px' }}
              px={{ base: 2, sm: 0 }}
            >
              To access tow management features and create tow requests, you need an active subscription. Choose a plan that
              fits your business needs.
            </Text>

            <HStack gap={{ base: 2, sm: 4 }} wrap="wrap" justify="center" px={{ base: 2, sm: 0 }}>
              <HStack gap={2}>
                <Icon as={Truck} boxSize={{ base: 4, sm: 5 }} color={accentColor} />
                <Text color={textColor} fontSize={{ base: 'xs', sm: 'sm' }}>
                  Tow Management
                </Text>
              </HStack>
              <HStack gap={2}>
                <Icon as={CreditCard} boxSize={{ base: 4, sm: 5 }} color={accentColor} />
                <Text color={textColor} fontSize={{ base: 'xs', sm: 'sm' }}>
                  Flexible Billing
                </Text>
              </HStack>
              <HStack gap={2}>
                <Icon as={Star} boxSize={{ base: 4, sm: 5 }} color={accentColor} />
                <Text color={textColor} fontSize={{ base: 'xs', sm: 'sm' }}>
                  Premium Support
                </Text>
              </HStack>
            </HStack>
          </VStack>

          {/* Pricing Cards */}
          {tiers && tiers.length > 0 && (
            <Grid
              templateColumns={
                tiers.length === 1
                  ? {
                      base: '1fr',
                      sm: 'minmax(280px, 400px)',
                      md: 'minmax(300px, 450px)',
                    }
                  : tiers.length === 2
                  ? {
                      base: '1fr',
                      sm: 'repeat(2, 1fr)',
                      md: 'repeat(2, 1fr)',
                      lg: 'repeat(2, 1fr)',
                    }
                  : {
                      base: '1fr',
                      sm: 'repeat(auto-fit, minmax(280px, 1fr))',
                      md: 'repeat(2, 1fr)',
                      lg: 'repeat(3, 1fr)',
                    }
              }
              gap={{ base: 4, sm: 6 }}
              maxW={tiers.length === 1 ? '500px' : '1200px'}
              mx="auto"
              alignItems="stretch"
              px={{ base: 2, sm: 0 }}
              justifyItems={tiers.length === 1 ? 'center' : 'stretch'}
            >
              {tiers.map((tier: ITier, index: number) => {
                const isPopular = tiers.length > 2 ? index === 1 : false; // Only show popular for 3+ tiers
                const isSelected = selectedTierId === tier.id;

                return (
                  <Card.Root
                    flex={1}
                    key={tier.id}
                    bg={cardBg}
                    borderRadius={{ base: 'lg', sm: 'xl' }}
                    boxShadow={isSelected ? '2xl' : 'lg'}
                    border={isSelected ? `2px solid ${accentColor}` : `1px solid ${borderColor}`}
                    position="relative"
                    cursor="pointer"
                    onClick={() => setSelectedTierId(tier.id)}
                    _hover={{
                      transform: { base: 'none', sm: 'translateY(-4px)' },
                      boxShadow: 'xl',
                      transition: 'all 0.3s ease',
                    }}
                    transition="all 0.3s ease"
                    w="full"
                    minH={{ base: 'auto', sm: '400px' }}
                  >
                    {isPopular && (
                      <Box
                        position="absolute"
                        top={{ base: '-8px', sm: '-12px' }}
                        left="50%"
                        transform="translateX(-50%)"
                        bg={premiumColor}
                        color="white"
                        px={{ base: 3, sm: 4 }}
                        py={{ base: 0.5, sm: 1 }}
                        borderRadius="full"
                        fontSize={{ base: 'xs', sm: 'sm' }}
                        fontWeight="bold"
                        zIndex={1}
                        whiteSpace="nowrap"
                      >
                        Most Popular
                      </Box>
                    )}

                    <CardHeader textAlign="center" pb={2} pt={{ base: 4, sm: 6 }}>
                      <VStack gap={{ base: 1, sm: 2 }}>
                        <Heading size={{ base: 'md', sm: 'lg' }} color={headingColor}>
                          {tier.name}
                        </Heading>
                        {tier.description && (
                          <Text color={textColor} fontSize={{ base: 'xs', sm: 'sm' }} textAlign="center">
                            {tier.description}
                          </Text>
                        )}
                      </VStack>
                    </CardHeader>

                    <CardBody
                      pt={0}
                      px={{ base: 4, sm: 6 }}
                      pb={{ base: 4, sm: 6 }}
                      display="flex"
                      flexDirection="column"
                      h="full"
                    >
                      <VStack gap={{ base: 4, sm: 6 }} align="stretch" flex={1}>
                        {/* Price */}
                        <Box textAlign="center">
                          <Text fontSize={{ base: '2xl', sm: '3xl', md: '4xl' }} fontWeight="bold" color={accentColor}>
                            ${tier.price}
                          </Text>
                          <Text color={textColor} fontSize={{ base: 'xs', sm: 'sm' }}>
                            {formatBillingIntervalWithPer(tier.billingInterval)}
                          </Text>
                        </Box>

                        {/* Features */}
                        <VStack gap={{ base: 3, sm: 4 }} align="stretch">
                          <HStack justify="space-between">
                            <Text color={textColor} fontSize={{ base: 'xs', sm: 'sm' }}>
                              Free tow requests:
                            </Text>
                            <Text fontWeight="semibold" color={headingColor} fontSize={{ base: 'xs', sm: 'sm' }}>
                              {tier.freeTowRequests}
                            </Text>
                          </HStack>
                          <HStack justify="space-between">
                            <Text color={textColor} fontSize={{ base: 'xs', sm: 'sm' }}>
                              Additional cost:
                            </Text>
                            <Text fontWeight="semibold" color={headingColor} fontSize={{ base: 'xs', sm: 'sm' }}>
                              ${tier.additionalTowCost}
                            </Text>
                          </HStack>
                        </VStack>

                        {/* Tier Features */}
                        {tier.features && tier.features.length > 0 && (
                          <Box flex={1}>
                            <Text
                              color={headingColor}
                              fontWeight="semibold"
                              fontSize={{ base: 'xs', sm: 'sm' }}
                              mb={{ base: 2, sm: 3 }}
                            >
                              What's included:
                            </Text>
                            <List.Root>
                              {tier.features.map((feature, featureIndex) => (
                                <List.Item
                                  key={featureIndex}
                                  color={textColor}
                                  fontSize={{ base: 'xs', sm: 'sm' }}
                                  mb={{ base: 1, sm: 2 }}
                                >
                                  <HStack gap={{ base: 1, sm: 2 }} align="start">
                                    <Icon
                                      as={Check}
                                      boxSize={{ base: 3, sm: 4 }}
                                      color="green.500"
                                      flexShrink={0}
                                      mt={0.5}
                                    />
                                    <Text>{feature}</Text>
                                  </HStack>
                                </List.Item>
                              ))}
                            </List.Root>
                          </Box>
                        )}
                      </VStack>

                      <CardFooter pt={4} px={0}>
                        <ButtonComponent
                          className={isSelected ? 'gradient-btn' : 'btn-gray'}
                          colorScheme={isSelected ? 'blue' : 'gray'}
                          variant={isSelected ? 'solid' : 'outline'}
                          size={{ base: 'md', sm: 'lg' }}
                          px={{ base: 3, sm: 4 }}
                          onClick={() => handleTierSelect(tier)}
                          loading={subscriptionLoading}
                          loadingText="Processing..."
                          w="full"
                          _hover={{
                            transform: { base: 'none', sm: 'translateY(-2px)' },
                            boxShadow: 'lg',
                          }}
                          transition="all 0.2s"
                          fontSize={{ base: 'sm', sm: 'md' }}
                        >
                          <Icon as={CreditCard} boxSize={{ base: 3, sm: 4 }} mr={{ base: 1, sm: 2 }} />
                          {isSelected ? 'Selected' : 'Choose Plan'}
                        </ButtonComponent>
                      </CardFooter>
                    </CardBody>
                  </Card.Root>
                );
              })}
            </Grid>
          )}

          {/* Additional Info */}
          <Card.Root bg={cardBg} borderRadius={{ base: 'md', sm: 'lg' }} boxShadow="md" mx={{ base: 2, sm: 0 }}>
            <CardBody p={{ base: 4, sm: 6 }}>
              <VStack gap={{ base: 3, sm: 4 }} textAlign="center">
                <Heading size={{ base: 'sm', sm: 'md' }} color={headingColor}>
                  Why Choose Our Platform?
                </Heading>
                <Grid
                  templateColumns={{
                    base: '1fr',
                    sm: 'repeat(2, 1fr)',
                    md: 'repeat(2, 1fr)',
                    lg: 'repeat(3, 1fr)',
                  }}
                  gap={{ base: 3, sm: 4, md: 6 }}
                  w="full"
                >
                  {features.map((feature, index) => (
                    <HStack key={index} gap={{ base: 2, sm: 3 }} align="start">
                      <Icon as={Check} boxSize={{ base: 4, sm: 5 }} color="green.500" flexShrink={0} mt={0.5} />
                      <Text color={textColor} fontSize={{ base: 'xs', sm: 'sm' }} textAlign="left">
                        {feature}
                      </Text>
                    </HStack>
                  ))}
                </Grid>
              </VStack>
            </CardBody>
          </Card.Root>

          {/* Contact Support */}
          <Box textAlign="center" py={{ base: 4, sm: 6, md: 8 }} px={{ base: 2, sm: 0 }}>
            <Text color={textColor} fontSize={{ base: 'xs', sm: 'sm' }} mb={{ base: 3, sm: 4 }}>
              Need help choosing a plan? Contact our support team.
            </Text>
            <ButtonComponent
              variant="outline"
              colorScheme="blue"
              onClick={() => router.push('/auth/contact-support')}
              size={{ base: 'sm', sm: 'md' }}
              px={{ base: 4, sm: 6 }}
            >
              Contact Support
            </ButtonComponent>
          </Box>
        </VStack>
      </Container>

      {/* Confirmation Dialog */}
      <DialogComponent isOpen={isConfirmationOpen} onOpenChange={onConfirmationClose} title="Confirm Subscription">
        {tierToConfirm && (
          <VStack gap={{ base: 4, sm: 6 }} align="stretch" maxH={{ base: '70vh', sm: '80vh' }} overflowY="auto">
            {/* Tier Summary */}
            <Box textAlign="center" p={{ base: 3, sm: 4 }} bg={billingInfoBg} borderRadius={{ base: 'md', sm: 'lg' }}>
              <Heading size={{ base: 'md', sm: 'lg' }} color={headingColor} mb={{ base: 1, sm: 2 }}>
                {tierToConfirm.name}
              </Heading>
              {tierToConfirm.description && (
                <Text color={textColor} fontSize={{ base: 'xs', sm: 'sm' }} mb={{ base: 2, sm: 4 }}>
                  {tierToConfirm.description}
                </Text>
              )}
              <Text fontSize={{ base: '2xl', sm: '3xl' }} fontWeight="bold" color={accentColor}>
                {formatPriceWithInterval(tierToConfirm.price, tierToConfirm.billingInterval)}
              </Text>
            </Box>

            {/* Subscription Details */}
            <VStack gap={{ base: 3, sm: 4 }} align="stretch">
              <Heading size={{ base: 'sm', sm: 'md' }} color={headingColor}>
                What you'll get:
              </Heading>

              <VStack gap={{ base: 2, sm: 3 }} align="stretch">
                <HStack
                  justify="space-between"
                  p={{ base: 2, sm: 3 }}
                  bg={featureBg}
                  borderRadius={{ base: 'sm', sm: 'md' }}
                >
                  <Text color={textColor} fontWeight="medium" fontSize={{ base: 'xs', sm: 'sm' }}>
                    Free tow requests:
                  </Text>
                  <Text fontWeight="bold" color={headingColor} fontSize={{ base: 'xs', sm: 'sm' }}>
                    {tierToConfirm.freeTowRequests}
                  </Text>
                </HStack>

                <HStack
                  justify="space-between"
                  p={{ base: 2, sm: 3 }}
                  bg={featureBg}
                  borderRadius={{ base: 'sm', sm: 'md' }}
                >
                  <Text color={textColor} fontWeight="medium" fontSize={{ base: 'xs', sm: 'sm' }}>
                    Additional tow cost:
                  </Text>
                  <Text fontWeight="bold" color={headingColor} fontSize={{ base: 'xs', sm: 'sm' }}>
                    ${tierToConfirm.additionalTowCost}
                  </Text>
                </HStack>
              </VStack>

              {/* Tier Features */}
              {tierToConfirm.features && tierToConfirm.features.length > 0 && (
                <Box>
                  <Text
                    color={headingColor}
                    fontWeight="semibold"
                    mb={{ base: 2, sm: 3 }}
                    fontSize={{ base: 'xs', sm: 'sm' }}
                  >
                    Features included:
                  </Text>
                  <List.Root>
                    {tierToConfirm.features.map((feature, index) => (
                      <List.Item key={index} color={textColor} fontSize={{ base: 'xs', sm: 'sm' }} mb={{ base: 1, sm: 2 }}>
                        <HStack gap={{ base: 1, sm: 2 }} align="start">
                          <Icon as={Check} boxSize={{ base: 3, sm: 4 }} color="green.500" flexShrink={0} mt={0.5} />
                          <Text>{feature}</Text>
                        </HStack>
                      </List.Item>
                    ))}
                  </List.Root>
                </Box>
              )}

              {/* Billing Info */}
              <Box
                p={{ base: 3, sm: 4 }}
                bg={billingInfoBg}
                borderRadius={{ base: 'sm', sm: 'md' }}
                border="1px solid"
                borderColor={billingInfoBorderColor}
              >
                <HStack gap={2} mb={3}>
                  <InputComponent
                    onChange={() => {
                      setIsTermsAccepted(!isTermsAccepted);
                    }}
                    checked={isTermsAccepted}
                    type="checkbox"
                    label={
                      <Text color={billingInfoTextColor} fontSize={{ base: 'xs', sm: 'sm' }}>
                        I accept the{' '}
                        <Link
                          href="/terms-of-service"
                          target="_blank"
                          color="blue.500"
                          textDecoration="underline"
                          _hover={{ color: 'blue.600' }}
                        >
                          Terms of Service
                        </Link>{' '}
                        and understand that my account will be automatically charged monthly unless I cancel my subscription.
                      </Text>
                    }
                  />
                </HStack>

                <Text color={billingInfoTextColor} fontSize={{ base: 'xs', sm: 'sm' }}>
                  Billing Information: By accepting the terms and conditions, your subscription will start immediately and
                  renew monthly. You can cancel anytime from your dashboard.
                </Text>
              </Box>
            </VStack>
          </VStack>
        )}

        <MainFooter>
          <ButtonComponent
            _hover={{
              transform: { base: 'none', sm: 'translateY(-2px)' },
              boxShadow: 'lg',
            }}
            px={{ base: 3, sm: 4 }}
            transition="all 0.2s"
            variant="secondary"
            mr={{ base: 2, sm: 3 }}
            onClick={onConfirmationClose}
            size={{ base: 'sm', sm: 'md' }}
            fontSize={{ base: 'sm', sm: 'md' }}
          >
            Cancel
          </ButtonComponent>
          <ButtonComponent
            colorScheme={isTermsAccepted ? 'blue' : 'gray'}
            _hover={{
              transform: { base: 'none', sm: 'translateY(-2px)' },
              boxShadow: 'lg',
            }}
            px={{ base: 3, sm: 4 }}
            transition="all 0.2s"
            onClick={handleConfirmSubscription}
            loading={subscriptionLoading}
            loadingText="Creating Subscription..."
            size={{ base: 'sm', sm: 'md' }}
            fontSize={{ base: 'sm', sm: 'md' }}
            disabled={!isTermsAccepted}
          >
            <Icon as={CreditCard} boxSize={{ base: 3, sm: 4 }} />
            Confirm & Subscribe
          </ButtonComponent>
        </MainFooter>
      </DialogComponent>
    </Box>
  );
};
