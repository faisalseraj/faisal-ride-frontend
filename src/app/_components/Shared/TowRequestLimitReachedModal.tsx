'use client';

import { AlertTriangle, ArrowUp, Calendar, CreditCard } from 'lucide-react';
import { Box, Flex, HStack, Icon, Skeleton, SkeletonText, Text, VStack, useDisclosure } from '@chakra-ui/react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';

import ButtonComponent from '@/components/Buttons/Button';
import { ChangeSubscriptionPlanModal } from './ChangeSubscriptionPlanModal';
import { getActiveTiers } from '@/app/_services/tiers.service';
import { getCompanySubscription } from '@/app/_services/subscriptions.service';
import { getTowRequestCountAndLimit } from '@/app/_services/tow-requests.service';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useSelf } from '@/app/_hooks/useSelf';

interface TowRequestLimitReachedModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCount?: number;
  limit?: number;
  nextBillingDate?: string;
}

export const TowRequestLimitReachedModal = ({
  isOpen,
  onClose,
  currentCount,
  limit,
  nextBillingDate,
}: TowRequestLimitReachedModalProps) => {
  const { self } = useSelf();
  const router = useRouter();
  
  // Theme-aware colors
  const textColor = useColorModeValue('gray.700', 'gray.300');
  const headingColor = useColorModeValue('gray.800', 'gray.100');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const bgColor = useColorModeValue('orange.50', 'orange.900');
  const iconColor = useColorModeValue('orange.500', 'orange.400');
  const cardBgColor = useColorModeValue('gray.50', 'gray.700');
  const mutedTextColor = useColorModeValue('gray.500', 'gray.400');
  const dividerColor = useColorModeValue('gray.400', 'gray.500');
  const subTextColor = useColorModeValue('gray.600', 'gray.400');
  const infoBgColor = useColorModeValue('blue.50', 'blue.900');
  const infoBorderColor = useColorModeValue('blue.200', 'blue.700');
  const infoTextColor = useColorModeValue('blue.700', 'blue.300');

  // State for subscription plan modal
  const { open: isChangePlanModalOpen, onOpen: onChangePlanModalOpen, onClose: onChangePlanModalClose } = useDisclosure();

  // Get company ID for subscription
  const companyId = self?.userType === 'tow-company-owner' ? self?.id || self?._id : self?.towCompanyId;

  // Fetch subscription and tiers for the plan modal
  const { data: subscriptionForModal, isLoading: isLoadingSubscription } = useQuery({
    queryKey: ['company-subscription', companyId],
    queryFn: () => getCompanySubscription(companyId!),
    enabled: !!companyId && isChangePlanModalOpen,
  });

  const { data: availableTiers, isLoading: isLoadingTiers } = useQuery({
    queryKey: ['active-tiers'],
    queryFn: () => getActiveTiers(),
    enabled: isChangePlanModalOpen,
  });

  // Fetch tow request count and limit (lightweight endpoint)
  const { data: countData, isLoading: isLoadingCount } = useQuery({
    queryKey: ['tow-request-count-and-limit'],
    queryFn: () => getTowRequestCountAndLimit(),
    enabled: isOpen,
    staleTime: 30 * 1000, // 30 seconds
  });

  const actualLimit = limit || countData?.limit || 0;
  const actualCount = currentCount ?? countData?.count ?? 0;
  const actualNextBillingDate = nextBillingDate || countData?.periodEnd;
  const tierName = countData?.tierName;
  const isLoading = isLoadingCount && !limit && !currentCount;

  const handleUpgrade = () => {
    onClose();
    router.push('/checkout/subscription/required');
  };

  const handleManageSubscription = () => {
    // If user has no subscription, redirect to subscription required page
    if (!countData?.hasActiveSubscription) {
      onClose();
      router.push('/checkout/subscription/required');
      return;
    }
    // If user has subscription, open the plan change modal
    onChangePlanModalOpen();
  };

  return (
    <>
      <DialogComponent isOpen={isOpen} onOpenChange={onClose} title="Tow Request Limit Reached" size="md">
        <VStack gap={6} textAlign="center">
          {/* Status Icon */}
          <Box p={4} bg={bgColor} borderRadius="full" border="2px solid" borderColor={iconColor}>
            <Icon as={AlertTriangle} boxSize={8} color={iconColor} />
          </Box>

          {/* Description */}
          {isLoading ? (
            <SkeletonText noOfLines={2} w="full" />
          ) : (
            <Text color={textColor} fontSize="md">
              You have reached your monthly limit of <strong>{actualLimit}</strong> tow requests for your current
              subscription plan.
            </Text>
          )}

          {/* Usage Stats */}
          <Box p={4} bg={cardBgColor} borderRadius="md" border="1px solid" borderColor={borderColor} w="full">
            {isLoading ? (
              <VStack gap={2}>
                <Skeleton height="16px" w="120px" mx="auto" />
                <HStack justify="center" gap={4} mt={2}>
                  <VStack gap={1}>
                    <Skeleton height="32px" w="40px" />
                    <Skeleton height="12px" w="40px" />
                  </VStack>
                  <Text color={dividerColor}>/</Text>
                  <VStack gap={1}>
                    <Skeleton height="32px" w="40px" />
                    <Skeleton height="12px" w="40px" />
                  </VStack>
                </HStack>
              </VStack>
            ) : (
              <VStack gap={2}>
                <Text fontSize="sm" color={subTextColor} mb={2}>
                  Current Usage:
                </Text>
                <HStack justify="center" gap={4}>
                  <VStack gap={1}>
                    <Text fontSize="2xl" fontWeight="bold" color={headingColor}>
                      {actualCount}
                    </Text>
                    <Text fontSize="xs" color={mutedTextColor}>
                      Used
                    </Text>
                  </VStack>
                  <Text color={dividerColor}>/</Text>
                  <VStack gap={1}>
                    <Text fontSize="2xl" fontWeight="bold" color={headingColor}>
                      {actualLimit}
                    </Text>
                    <Text fontSize="xs" color={mutedTextColor}>
                      Limit
                    </Text>
                  </VStack>
                </HStack>
              </VStack>
            )}
          </Box>

          {/* Next Steps */}
          <VStack gap={3} align="start" w="full">
            <Text color={textColor} fontSize="sm" fontWeight="semibold">
              What can you do?
            </Text>
            {isLoading ? (
              <VStack gap={2} align="start" w="full">
                <Flex align="start" gap={3} w="full">
                  <Box w={2} h={2} bg="blue.500" borderRadius="full" mt={2} flexShrink={0} />
                  <Box flex="1">
                    <Skeleton height="16px" w="60%" mb={1} />
                    <Skeleton height="12px" w="90%" />
                  </Box>
                </Flex>
                <Flex align="start" gap={3} w="full">
                  <Box w={2} h={2} bg="green.500" borderRadius="full" mt={2} flexShrink={0} />
                  <Box flex="1">
                    <Skeleton height="16px" w="70%" mb={1} />
                    <Skeleton height="12px" w="100%" />
                  </Box>
                </Flex>
              </VStack>
            ) : (
              <VStack gap={2} align="start" w="full">
                <Flex align="start" gap={3}>
                  <Box w={2} h={2} bg="blue.500" borderRadius="full" mt={2} />
                  <Box flex="1">
                    <Text textAlign={'left'} color={textColor} fontSize="sm" fontWeight="medium">
                      Upgrade Your Plan
                    </Text>
                    <Text color={mutedTextColor} fontSize="xs">
                      Choose a higher tier with more tow requests included
                    </Text>
                  </Box>
                </Flex>
                <Flex align="start" gap={3}>
                  <Box w={2} h={2} bg="green.500" borderRadius="full" mt={2} />
                  <Box flex="1">
                    <Text textAlign={'left'} color={textColor} fontSize="sm" fontWeight="medium">
                      Wait for Next Billing Cycle
                    </Text>
                    <Text color={mutedTextColor} fontSize="xs">
                      {actualNextBillingDate
                        ? `Your limit will reset on ${new Date(actualNextBillingDate).toLocaleDateString()}`
                        : 'Your limit will reset at the start of your next billing period'}
                    </Text>
                  </Box>
                </Flex>
              </VStack>
            )}
          </VStack>

          {/* Current Plan Info */}
          {isLoading ? (
            <Skeleton height="40px" w="full" borderRadius="md" />
          ) : (
            tierName && (
              <Box p={3} bg={infoBgColor} borderRadius="md" border="1px solid" borderColor={infoBorderColor} w="full">
                <Text fontSize="xs" color={infoTextColor} fontWeight="medium">
                  Current Plan: {tierName}
                </Text>
              </Box>
            )
          )}
        </VStack>

        <MainFooter>
          <ButtonComponent onClick={onClose}>Close</ButtonComponent>

          <ButtonComponent
            onClick={handleManageSubscription}
            loading={isLoadingSubscription}
            // w="full"
            leftIcon={<Icon as={CreditCard} boxSize={4} />}
          >
            Manage Subscription
          </ButtonComponent>
        </MainFooter>
      </DialogComponent>

      {subscriptionForModal && countData?.hasActiveSubscription && (
        <ChangeSubscriptionPlanModal
          isOpen={isChangePlanModalOpen}
          onClose={onChangePlanModalClose}
          currentSubscription={subscriptionForModal}
          availableTiers={availableTiers ?? undefined}
          tiersLoading={isLoadingTiers}
          subscriptionId={subscriptionForModal?.id!}
          companyId={companyId!}
        />
      )}
    </>
  );
};
