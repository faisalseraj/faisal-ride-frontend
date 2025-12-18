'use client';

import {
  Alert,
  AlertDescription,
  AlertIndicator,
  AlertTitle,
  Badge,
  Box,
  Card,
  CardBody,
  Flex,
  HStack,
  Icon,
  Spinner,
  Text,
  VStack,
  useDisclosure,
} from '@chakra-ui/react';
import {
  ArrowDown,
  CheckCircle,
  TrendingUp,
} from 'lucide-react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import ButtonComponent from '@/components/Buttons/Button';
import { ISubscription } from '@/app/_services/subscriptions.service';
import { ITier } from '@/app/_services/tiers.service';
import { changeSubscriptionTier } from '@/app/_services/subscriptions.service';
import { formatPriceWithInterval } from '@/app/_utils/billing.utils';
import { toaster } from '@/components/ui/toaster';
import { useColorModeValue as useChakraColorModeValue } from '@/components/ui/color-mode';
import { useState } from 'react';

interface ChangeSubscriptionPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSubscription: ISubscription | null | undefined;
  availableTiers: ITier[] | undefined;
  tiersLoading: boolean;
  subscriptionId: string;
  companyId: string;
}

export const ChangeSubscriptionPlanModal = ({
  isOpen,
  onClose,
  currentSubscription,
  availableTiers,
  tiersLoading,
  subscriptionId,
  companyId,
}: ChangeSubscriptionPlanModalProps) => {
  const [selectedTierId, setSelectedTierId] = useState<string>('');
  const { open: isCrossIntervalAlertOpen, onOpen: onCrossIntervalAlertOpen, onClose: onCrossIntervalAlertClose } = useDisclosure();
  const [pendingTierChange, setPendingTierChange] = useState<string | null>(null);
  const queryClient = useQueryClient();

  // Theme-aware colors
  const cardBg: any = useChakraColorModeValue('white', 'gray.800');
  const textColor = useChakraColorModeValue('gray.600', 'gray.300');
  const headingColor = useChakraColorModeValue('gray.800', 'gray.100');
  const borderColor = useChakraColorModeValue('gray.200', 'gray.600');
  const accentColor = useChakraColorModeValue('blue.500', 'blue.400');
  const dangerBg = useChakraColorModeValue('red.50', 'red.900');
  const dangerBorder = useChakraColorModeValue('red.200', 'red.700');
  const selectedTierBg = useChakraColorModeValue('blue.50', 'blue.900');

  // Change tier mutation
  const changeTierMutation = useMutation({
    mutationFn: (tierId: string) => changeSubscriptionTier(subscriptionId, tierId),
    onSuccess: (data: any) => {
      toaster.create({
        title: 'Success',
        description: 'Subscription plan changed successfully',
        type: 'success',
        duration: 5000,
      });
      queryClient.invalidateQueries({ queryKey: ['company-subscription', companyId] });
      queryClient.invalidateQueries({ queryKey: ['company-subscription-enhanced', companyId] });
      onClose();
      onCrossIntervalAlertClose();
      setSelectedTierId('');
      setPendingTierChange(null);
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error',
        description: error?.message || 'Failed to change subscription plan',
        type: 'error',
        duration: 5000,
      });
    },
  });

  // Check if selected tier is a cross-interval change
  const isCrossIntervalChange = (selectedTierId: string): boolean => {
    if (!currentSubscription || !availableTiers || !selectedTierId) return false;
    
    const currentTier = currentSubscription.tierId as any;
    const selectedTier = availableTiers.find((t) => t.id === selectedTierId);
    
    if (!currentTier || !selectedTier) return false;
    
    return currentTier.billingInterval !== selectedTier.billingInterval;
  };

  const handleConfirmChangeTier = async () => {
    if (!selectedTierId) return;

    // Check if this is a cross-interval change
    if (isCrossIntervalChange(selectedTierId)) {
      // Store the pending change and show alert
      setPendingTierChange(selectedTierId);
      onCrossIntervalAlertOpen();
      return;
    }

    // Same interval - proceed directly
    await changeTierMutation.mutateAsync(selectedTierId);
    queryClient.invalidateQueries();
  };

  const handleConfirmCrossIntervalChange = async () => {
    if (pendingTierChange) {
      await changeTierMutation.mutateAsync(pendingTierChange);
      queryClient.invalidateQueries();
      onCrossIntervalAlertClose();
      setPendingTierChange(null);
      setSelectedTierId('');
    }
  };

  const handleClose = () => {
    setSelectedTierId('');
    setPendingTierChange(null);
    onClose();
  };

  return (
    <>
      {/* Change Plan Modal */}
      <DialogComponent isOpen={isOpen} onOpenChange={handleClose} title="Change Subscription Plan" size="lg">
        <VStack align="stretch" gap={4}>
          {tiersLoading ? (
            <Flex justify="center" py={8}>
              <Spinner size="lg" color={accentColor} />
            </Flex>
          ) : (
            <>
              {/* Current Plan */}
              {currentSubscription?.tierId && (
                <Box>
                  <Text fontSize="sm" fontWeight="bold" color={textColor} mb={2}>
                    CURRENT PLAN
                  </Text>
                  <Card.Root bg={dangerBg} borderColor={dangerBorder} borderWidth={2}>
                    <CardBody>
                      <Flex justify="space-between" align="center">
                        <VStack align="start" gap={1}>
                          <Text fontWeight="bold" color={headingColor}>
                            {(currentSubscription.tierId as any).name}
                          </Text>
                          <Text fontSize="sm" color={textColor}>
                            {formatPriceWithInterval((currentSubscription.tierId as any).price, (currentSubscription.tierId as any).billingInterval)}
                          </Text>
                        </VStack>
                        <Badge colorPalette="green">Current</Badge>
                      </Flex>
                    </CardBody>
                  </Card.Root>
                </Box>
              )}

              {/* Available Tiers - categorized */}
              {availableTiers && currentSubscription && (
                <>
                  {/* Upgrade Plans */}
                  {availableTiers.filter((tier) => tier.id !== (currentSubscription.tierId as any)?.id && tier.price > (currentSubscription.tierId as any)?.price).length > 0 && (
                    <Box>
                      <HStack gap={2} mb={2}>
                        <Icon as={TrendingUp} boxSize={4} color="green.500" />
                        <Text fontSize="sm" fontWeight="bold" color="green.500">
                          UPGRADE PLANS
                        </Text>
                      </HStack>
                      {availableTiers
                        .filter((tier) => tier.id !== (currentSubscription.tierId as any)?.id && tier.price > (currentSubscription.tierId as any)?.price)
                        .map((tier) => (
                          <Card.Root
                            key={tier.id + 'upgrade-available-tiers'}
                            bg={selectedTierId === tier.id ? selectedTierBg : cardBg}
                            borderColor={selectedTierId === tier.id ? accentColor : borderColor}
                            borderWidth={selectedTierId === tier.id ? 2 : 1}
                            cursor="pointer"
                            onClick={() => setSelectedTierId(tier.id)}
                            _hover={{ borderColor: accentColor }}
                            mb={2}
                          >
                            <CardBody>
                              <Flex justify="space-between" align="center">
                                <VStack align="start" gap={1}>
                                  <Flex align="center" gap={2}>
                                    <Text fontWeight="bold" color={headingColor}>
                                      {tier.name}
                                    </Text>
                                    <Badge colorPalette="green" size="sm">Upgrade</Badge>
                                  </Flex>
                                  <Text fontSize="sm" color={textColor}>
                                    {formatPriceWithInterval(tier.price, tier.billingInterval)}
                                  </Text>
                                  <Text fontSize="xs" color="green.600">
                                    {currentSubscription && tier.billingInterval !== (currentSubscription.tierId as any)?.billingInterval
                                      ? '⚠️ Cross-interval upgrade • Current subscription will be cancelled • New subscription created immediately'
                                      : 'Upgrade immediately • Prorated billing • Access all features right away'}
                                  </Text>
                                </VStack>
                                {selectedTierId === tier.id && <Icon as={CheckCircle} boxSize={5} color={accentColor} />}
                              </Flex>
                            </CardBody>
                          </Card.Root>
                        ))}
                    </Box>
                  )}

                  {/* Downgrade Plans */}
                  {availableTiers.filter((tier) => tier.id !== (currentSubscription.tierId as any)?.id && tier.price < (currentSubscription.tierId as any)?.price).length > 0 && (
                    <Box>
                      <HStack gap={2} mb={2}>
                        <Icon as={ArrowDown} boxSize={4} color="orange.500" />
                        <Text fontSize="sm" fontWeight="bold" color="orange.500">
                          DOWNGRADE PLANS
                        </Text>
                      </HStack>
                      {availableTiers
                        .filter((tier) => tier.id !== (currentSubscription.tierId as any)?.id && tier.price < (currentSubscription.tierId as any)?.price)
                        .map((tier) => (
                          <Card.Root
                            key={tier.id + 'available-tiers'}
                            bg={selectedTierId === tier.id ? selectedTierBg : cardBg}
                            borderColor={selectedTierId === tier.id ? accentColor : borderColor}
                            borderWidth={selectedTierId === tier.id ? 2 : 1}
                            cursor="pointer"
                            onClick={() => setSelectedTierId(tier.id)}
                            _hover={{ borderColor: accentColor }}
                            mb={2}
                          >
                            <CardBody>
                              <Flex justify="space-between" align="center">
                                <VStack align="start" gap={1}>
                                  <Flex align="center" gap={2}>
                                    <Text fontWeight="bold" color={headingColor}>
                                      {tier.name}
                                    </Text>
                                    <Badge colorPalette="orange" size="sm">Downgrade</Badge>
                                  </Flex>
                                  <Text fontSize="sm" color={textColor}>
                                    {formatPriceWithInterval(tier.price, tier.billingInterval)}
                                  </Text>
                                  <Text fontSize="xs" color="orange.600">
                                    {currentSubscription && tier.billingInterval !== (currentSubscription.tierId as any)?.billingInterval
                                      ? '⚠️ Cross-interval downgrade • Change applied at period end • No immediate charges'
                                      : 'Effective at period end • No immediate charges • Full access until then'}
                                  </Text>
                                </VStack>
                                {selectedTierId === tier.id && <Icon as={CheckCircle} boxSize={5} color={accentColor} />}
                              </Flex>
                            </CardBody>
                          </Card.Root>
                        ))}
                    </Box>
                  )}
                </>
              )}
            </>
          )}
        </VStack>
        <MainFooter>
          <HStack gap={2}>
            <ButtonComponent variant="secondary" onClick={handleClose}>
              Cancel
            </ButtonComponent>
            <ButtonComponent
              colorPalette="blue"
              onClick={handleConfirmChangeTier}
              loading={changeTierMutation.isPending}
              disabled={!selectedTierId}
            >
              {selectedTierId ?currentSubscription && availableTiers && (() => {
                const selectedTier = availableTiers.find((t) => t.id === selectedTierId);
                const currentTier = currentSubscription.tierId as any;
                if (selectedTier && currentTier) {
                  if (selectedTier.price > currentTier.price) {
                    return 'Upgrade Now';
                  } else if (selectedTier.price < currentTier.price) {
                    return 'Schedule Downgrade';
                  }
                }
                return 'Change Plan';
              })(): 'Select a plan'}
            </ButtonComponent>
          </HStack>
        </MainFooter>
      </DialogComponent>

      {/* Cross-Interval Change Alert Modal */}
      <DialogComponent 
        isOpen={isCrossIntervalAlertOpen} 
        onOpenChange={onCrossIntervalAlertClose} 
        title="Billing Interval Change Notice" 
        size="lg"
      >
        <VStack align="stretch" gap={4}>
          {pendingTierChange && currentSubscription && availableTiers && (() => {
            const selectedTier = availableTiers.find((t) => t.id === pendingTierChange);
            const currentTier = currentSubscription.tierId as any;
            
            if (!selectedTier || !currentTier) return null;
            
            const isUpgrade = selectedTier.price > currentTier.price;
            const isDowngrade = selectedTier.price < currentTier.price;
            
            return (
              <>
                <Alert.Root 
                  status={isUpgrade ? "warning" : "info"} 
                  borderRadius="md"
                >
                  <AlertIndicator />
                  <Box>
                    <AlertTitle>
                      {isUpgrade ? "Cross-Interval Upgrade" : "Cross-Interval Downgrade"}
                    </AlertTitle>
                    <AlertDescription>
                      {isUpgrade ? (
                        <>
                          You're upgrading from a <strong>{currentTier.billingInterval}</strong> plan to a <strong>{selectedTier.billingInterval}</strong> plan.
                          <br /><br />
                          <strong>Important:</strong> Your current subscription will be <strong>cancelled immediately</strong> and a new subscription will be created right away. 
                          You'll be charged the <strong>full price</strong> of the new plan.
                        </>
                      ) : (
                        <>
                          You're downgrading from a <strong>{currentTier.billingInterval}</strong> plan to a <strong>{selectedTier.billingInterval}</strong> plan.
                          <br /><br />
                          <strong>Important:</strong> The change will be applied at the end of your current billing period. 
                          You'll continue to have full access to your current plan until then. No immediate charges or refunds will be applied.
                        </>
                      )}
                    </AlertDescription>
                  </Box>
                </Alert.Root>

                <Box p={4} bg={isUpgrade ? "orange.50" : "blue.50"} borderRadius="md" border="1px solid" borderColor={isUpgrade ? "orange.200" : "blue.200"}>
                  <VStack align="start" gap={2}>
                    <Text fontSize="sm" fontWeight="bold" color={isUpgrade ? "orange.900" : "blue.900"}>
                      Current Plan:
                    </Text>
                    <Text fontSize="md" color={isUpgrade ? "orange.700" : "blue.700"}>
                      {currentTier.name} - {formatPriceWithInterval(currentTier.price, currentTier.billingInterval)}
                    </Text>
                    <Text fontSize="sm" fontWeight="bold" color={isUpgrade ? "orange.900" : "blue.900"} mt={2}>
                      New Plan:
                    </Text>
                    <Text fontSize="md" color={isUpgrade ? "orange.700" : "blue.700"}>
                      {selectedTier.name} - {formatPriceWithInterval(selectedTier.price, selectedTier.billingInterval)}
                    </Text>
                  </VStack>
                </Box>

                {isUpgrade && currentSubscription.currentPeriodEnd && (
                  <Box p={4} bg="yellow.50" borderRadius="md" border="1px solid" borderColor="yellow.200">
                    <Text fontSize="sm" color="yellow.800">
                      <strong>Note:</strong> Your current subscription will end immediately. 
                      The new subscription will start right away with a new billing cycle.
                    </Text>
                  </Box>
                )}

                {isDowngrade && currentSubscription.currentPeriodEnd && (
                  <Box p={4} bg="blue.50" borderRadius="md" border="1px solid" borderColor="blue.200">
                    <Text fontSize="sm" color="blue.800">
                      <strong>Effective Date:</strong> {new Date(currentSubscription.currentPeriodEnd).toLocaleDateString()}
                      <br />
                      You'll continue to have access to all current features until this date.
                    </Text>
                  </Box>
                )}
              </>
            );
          })()}
        </VStack>
        <MainFooter>
          <HStack gap={2}>
            <ButtonComponent variant="secondary" onClick={() => {
              onCrossIntervalAlertClose();
              setPendingTierChange(null);
            }}>
              Cancel
            </ButtonComponent>
            <ButtonComponent
              colorPalette={pendingTierChange && currentSubscription && availableTiers ? 
                (availableTiers.find((t) => t.id === pendingTierChange)?.price || 0) > (currentSubscription.tierId as any)?.price ? "orange" : "blue"
                : "blue"
              }
              onClick={handleConfirmCrossIntervalChange}
              loading={changeTierMutation.isPending}
            >
              {pendingTierChange && currentSubscription && availableTiers && (() => {
                const selectedTier = availableTiers.find((t) => t.id === pendingTierChange);
                const currentTier = currentSubscription.tierId as any;
                if (selectedTier && currentTier) {
                  if (selectedTier.price > currentTier.price) {
                    return 'Confirm Upgrade';
                  } else if (selectedTier.price < currentTier.price) {
                    return 'Schedule Downgrade';
                  }
                }
                return 'Confirm Change';
              })()}
            </ButtonComponent>
          </HStack>
        </MainFooter>
      </DialogComponent>
    </>
  );
};

