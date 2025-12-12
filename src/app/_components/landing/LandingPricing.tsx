'use client';

import {
  Badge,
  Box,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Flex,
  HStack,
  Heading,
  Icon,
  List,
  ListItem,
  Spinner,
  Stack,
  Text,
  VStack,
} from '@chakra-ui/react';
import { Check, Star } from 'lucide-react';

import { ITier } from '@/app/_services/tiers.service';
import { formatBillingIntervalWithPer } from '@/app/_utils/billing.utils';
import { getActiveTiers } from '@/app/_services/tiers.service';
import { toaster } from '@/components/ui/toaster';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useSelf } from '@/app/_hooks/useSelf';

interface LandingPricingProps {
  staticTiers?: ITier[];
}

export const LandingPricing = ({ staticTiers }: LandingPricingProps) => {
  const { self } = useSelf();
  const router = useRouter();

  // Theme-aware colors
  const bgColor = useColorModeValue('gray.50', 'gray.900');
  const cardBg = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.600', 'gray.300');
  const headingColor = useColorModeValue('gray.800', 'gray.100');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const accentColor = useColorModeValue('secondary.500', 'secondary.400');

  // Use static tiers if provided, otherwise fetch from API
  const { data: apiTiers, isLoading, error } = useQuery({
    queryKey: ['activeTiers'],
    queryFn: getActiveTiers,
    enabled: !staticTiers, // Only fetch if no static data provided
  });

  const tiers = staticTiers || apiTiers;

  const handleChoosePlan = (tierId: string, tierName: string) => {
    if (!self) {
      // User not logged in - redirect to login
      toaster.create({
        title: 'Login Required',
        description: 'Please log in to subscribe to a plan',
        type: 'info',
        duration: 5000,
      });
      router.push('/login');
      return;
    }

    // Check if user is a tow company owner or manager
    if (self.userType === 'tow-company-owner' || self.userType === 'tow-company-manager') {
      // Redirect to dashboard where they can manage subscriptions
      toaster.create({
        title: 'Redirecting to Dashboard',
        description: 'You can manage your subscription in the dashboard',
        type: 'info',
        duration: 3000,
      });
      router.push('/dashboard');
      return;
    }

    // For other user types, show a message
    toaster.create({
      title: 'Subscription Not Available',
      description: 'Subscription management is only available for tow company owners and managers',
      type: 'warning',
      duration: 5000,
    });
  };

  if (isLoading && !staticTiers) {
    return (
      <Box py={20} bg={bgColor}>
        <Box maxW="7xl" mx="auto" px={4}>
          <VStack gap={8}>
            <VStack gap={4} textAlign="center">
              <Heading size="2xl" color={headingColor}>
                Choose Your Plan
              </Heading>
              <Text fontSize="lg" color={textColor} maxW="2xl">
                Select the perfect plan for your parking management needs
              </Text>
            </VStack>
            <Box display="flex" justifyContent="center" alignItems="center" minH="400px">
              <VStack gap={4}>
                <Spinner size="xl" color={accentColor} />
                <Text color={textColor}>Loading pricing plans...</Text>
              </VStack>
            </Box>
          </VStack>
        </Box>
      </Box>
    );
  }

  if (error || !tiers || tiers.length === 0) {
    return (
      <Box py={20} bg={bgColor}>
        <Box maxW="7xl" mx="auto" px={4}>
          <VStack gap={8}>
            <VStack gap={4} textAlign="center">
              <Heading size="2xl" color={headingColor}>
                Choose Your Plan
              </Heading>
              <Text fontSize="lg" color={textColor} maxW="2xl">
                Select the perfect plan for your parking management needs
              </Text>
            </VStack>
            <Box textAlign="center">
              <Text color={textColor}>
                {error ? 'Error loading pricing plans' : 'No pricing plans available'}
              </Text>
            </Box>
          </VStack>
        </Box>
      </Box>
    );
  }

  return (
    <Box id="pricing" py={20} bg={bgColor}>
      <Box maxW="7xl" mx="auto" px={4}>
        <VStack gap={16}>
          {/* Header */}
          <VStack gap={4} textAlign="center">
            <Heading size="2xl" color={headingColor}>
              Choose Your Plan
            </Heading>
            <Text fontSize="lg" color={textColor} maxW="2xl">
              Choose the perfect plan for your carpooling needs. 
              All plans include our core features with different usage limits.
            </Text>
          </VStack>

          {/* Pricing Cards */}
          <Stack
            direction={{ base: 'column', lg: 'row' }}
            gap={8}
            align="stretch"
            justify="center"
            w="full"
          >
            {tiers.map((tier: ITier, index) => {
              const isPopular = index === 1; // Make the middle tier popular
              
              return (
                <Card.Root
                  key={tier.id}
                  bg={cardBg}
                  borderRadius="xl"
                  boxShadow="xl"
                  border={isPopular ? `2px solid ${accentColor}` : `1px solid ${borderColor}`}
                  position="relative"
                  w={{ base: 'full', lg: '350px' }}
                  maxW="400px"
                >
                  {isPopular && (
                    <Box
                      position="absolute"
                      top="-12px"
                      left="50%"
                      transform="translateX(-50%)"
                    >
                      <Badge
                        bg={accentColor}
                        color="white"
                        px={4}
                        py={2}
                        borderRadius="full"
                        fontSize="sm"
                        fontWeight="bold"
                      >
                        <HStack gap={1}>
                          <Icon as={Star} boxSize={3} />
                          <Text>Most Popular</Text>
                        </HStack>
                      </Badge>
                    </Box>
                  )}

                  <CardHeader textAlign="center" pt={isPopular ? 8 : 6}>
                    <VStack gap={2}>
                      <Heading size="lg" color={headingColor}>
                        {tier.name}
                      </Heading>
                      {tier.description && (
                        <Text color={textColor} fontSize="sm">
                          {tier.description}
                        </Text>
                      )}
                      <Box>
                        <Text fontSize="4xl" fontWeight="bold" color={accentColor}>
                          ${tier.price}
                        </Text>
                        <Text color={textColor} fontSize="sm">
                          {formatBillingIntervalWithPer(tier.billingInterval)}
                        </Text>
                      </Box>
                    </VStack>
                  </CardHeader>

                  <CardBody pt={0}>
                    <VStack gap={6} align="stretch">
                      {/* Usage Limits */}
                      <Box textAlign="center">
                        <Text color={textColor} fontSize="sm" mb={2}>
                          Ride Limits
                        </Text>
                        <HStack justify="center" gap={4}>
                          <VStack gap={1}>
                            <Text fontSize="2xl" fontWeight="bold" color={headingColor}>
                              {tier.freeTowRequests}
                            </Text>
                            <Text color={textColor} fontSize="xs">
                              Free rides per month
                            </Text>
                          </VStack>
                          <Text color={textColor} fontSize="sm">
                            then
                          </Text>
                          <VStack gap={1}>
                            <Text fontSize="2xl" fontWeight="bold" color={headingColor}>
                              ${tier.additionalTowCost}
                            </Text>
                            <Text color={textColor} fontSize="xs">
                              per additional ride
                            </Text>
                          </VStack>
                        </HStack>
                      </Box>

                      {/* Features */}
                      {tier.features && tier.features.length > 0 && (
                        <Box>
                          <Text color={headingColor} fontWeight="semibold" mb={3}>
                            What's included:
                          </Text>
                          <List.Root>
                            {tier.features.map((feature, featureIndex) => (
                              <List.Item key={featureIndex} color={textColor} fontSize="sm" mb={2}>
                                <HStack gap={2}>
                                  <Icon as={Check} color="green.500" boxSize={4} />
                                  <Text>{feature}</Text>
                                </HStack>
                              </List.Item>
                            ))}
                          </List.Root>
                        </Box>
                      )}

                      {/* Core Features (always included) */}
                      <Box>
                        <Text color={headingColor} fontWeight="semibold" mb={3}>
                          Core Features:
                        </Text>
                        <List.Root>
                          <List.Item color={textColor} fontSize="sm" mb={2}>
                            <HStack gap={2}>
                              <Icon as={Check} color="green.500" boxSize={4} />
                              <Text>Smart ride matching</Text>
                            </HStack>
                          </List.Item>
                          <List.Item color={textColor} fontSize="sm" mb={2}>
                            <HStack gap={2}>
                              <Icon as={Check} color="green.500" boxSize={4} />
                              <Text>Verified users & safety</Text>
                            </HStack>
                          </List.Item>
                          <List.Item color={textColor} fontSize="sm" mb={2}>
                            <HStack gap={2}>
                              <Icon as={Check} color="green.500" boxSize={4} />
                              <Text>Route optimization</Text>
                            </HStack>
                          </List.Item>
                          <List.Item color={textColor} fontSize="sm" mb={2}>
                            <HStack gap={2}>
                              <Icon as={Check} color="green.500" boxSize={4} />
                              <Text>24/7 support</Text>
                            </HStack>
                          </List.Item>
                        </List.Root>
                      </Box>
                    </VStack>
                  </CardBody>

                  <CardFooter pt={0}>
                    <Button
                      bg={isPopular ? accentColor : undefined}
                      color={isPopular ? 'white' : undefined}
                      variant={isPopular ? 'solid' : 'outline'}
                      size="lg"
                      w="full"
                      onClick={() => handleChoosePlan(tier.id, tier.name)}
                      _hover={{
                        transform: 'translateY(-2px)',
                        boxShadow: 'lg',
                        bg: isPopular ? accentColor : undefined,
                      }}
                      transition="all 0.2s"
                    >
                      {!self ? 'Login to Subscribe' : 
                       (self.userType === 'tow-company-owner' || self.userType === 'tow-company-manager') ? 
                       'Manage Subscription' : 'Choose Plan'}
                    </Button>
                  </CardFooter>
                </Card.Root>
              );
            })}
          </Stack>

          {/* Additional Info */}
          <Box textAlign="center" maxW="2xl">
            <Text color={textColor} fontSize="sm">
              All plans include a 30-day free trial. No setup fees. Cancel anytime.
            </Text>
          </Box>
        </VStack>
      </Box>
    </Box>
  );
};
