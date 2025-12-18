'use client';

import {
  Alert,
  AlertDescription,
  AlertIndicator,
  AlertTitle,
  Badge,
  Box,
  Button,
  Card,
  CardBody,
  CardHeader,
  Flex,
  Grid,
  GridItem,
  HStack,
  Icon,
  IconButton,
  Spinner,
  Stack,
  Text,
  Tooltip,
  VStack,
  useDisclosure,
} from '@chakra-ui/react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Calendar,
  CheckCircle,
  Clock,
  CreditCard,
  DollarSign,
  Download,
  ExternalLink,
  Plus,
  RefreshCw,
  Settings,
  Shield,
  Star,
  TrendingUp,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import {
  cancelSubscription,
  changeSubscriptionTier,
  getCompanySubscription,
  reactivateSubscription,
} from '@/app/_services/subscriptions.service';
// Stripe service imports
import {
  createCheckoutSession,
  createCustomerPortalSession,
  createSetupIntent,
  deletePaymentMethod,
  getInvoices,
  getInvoicePdfUrl,
  getPaymentMethods,
  setDefaultPaymentMethod,
  type Invoice,
} from '@/app/_services/stripe.service';
import { formatBillingInterval, formatPriceWithInterval } from '@/app/_utils/billing.utils';
import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import ButtonComponent from '@/components/Buttons/Button';
import { ChangeSubscriptionPlanModal } from './ChangeSubscriptionPlanModal';
import { CustomTable } from './Table';
import CustomTabs from '@/components/ui/tabs';
import { getActiveTiers } from '@/app/_services/tiers.service';
import { loadStripe } from '@stripe/stripe-js';
import { toaster } from '@/components/ui/toaster';
import { useColorModeValue as useChakraColorModeValue } from '@/components/ui/color-mode';
import { useRouter } from 'next/navigation';
import { useSelf } from '@/app/_hooks/useSelf';
import { useSubscriptionManagement } from '@/app/_hooks/useSubscriptionManagement';
import { getCurrency } from '@/app/_utils/currency';

interface EnhancedSubscriptionManagementProps {
  companyId: string;
}

interface PaymentMethod {
  id: string;
  type: string;
  card: {
    brand: string;
    last4: string;
    expMonth: number;
    expYear: number;
  };
  isDefault: boolean;
}

interface SetupIntent {
  clientSecret: string;
  id: string;
}

export const EnhancedSubscriptionManagement = ({ hideHeader }: { hideHeader?: boolean }) => {
  const { self } = useSelf();
  // Memoize companyId to prevent unnecessary re-renders
  const companyId = useMemo(() => {
    if (!self) return undefined;
    return self?.userType === 'tow-company-owner' ? self?.id || self?._id : self?.towCompanyId;
  }, [self?.userType, self?.id, self?._id, self?.towCompanyId]);
  const { open: isChangePlanOpen, onOpen: onChangePlanOpen, onClose: onChangePlanClose } = useDisclosure();
  const { open: isCancelOpen, onOpen: onCancelOpen, onClose: onCancelClose } = useDisclosure();
  const { open: isPaymentMethodsOpen, onOpen: onPaymentMethodsOpen, onClose: onPaymentMethodsClose } = useDisclosure();
  const { open: isAddCardOpen, onOpen: onAddCardOpen, onClose: onAddCardClose } = useDisclosure();
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [setupIntent, setSetupIntent] = useState<SetupIntent | null>(null);
  const [isLoadingPaymentMethods, setIsLoadingPaymentMethods] = useState(false);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isLoadingInvoices, setIsLoadingInvoices] = useState(false);



  const router = useRouter();
  const queryClient = useQueryClient();

  // Theme-aware colors
  const cardBg: any = useChakraColorModeValue('white', 'gray.800');
  const textColor = useChakraColorModeValue('gray.600', 'gray.300');
  const headingColor = useChakraColorModeValue('gray.800', 'gray.100');
  const accentColor = useChakraColorModeValue('blue.500', 'blue.400');

  // Fetch current subscription
  const { data: currentSubscription, isLoading: subscriptionLoading } = useQuery({
    queryKey: ['company-subscription-enhanced', companyId],
    queryFn: () => {
      return getCompanySubscription(companyId!)
    },
    enabled: !!companyId,
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes - prevent refetching too often
    gcTime: 10 * 60 * 1000, // 10 minutes - cache time
    refetchOnWindowFocus: false, // Prevent refetch on window focus
    refetchOnMount: false, // Prevent refetch on mount if data exists
  });

    // Initialize Stripe promise
    const stripePromise = useMemo(() => {
      if(currentSubscription?.status !== 'active') return null;
      const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
      if (!publishableKey) {
        console.warn('NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is not set');
        return null;
      }
      return loadStripe(publishableKey);
    }, []);
  // Fetch available tiers
  const { data: availableTiers, isLoading: tiersLoading } = useQuery({
    queryKey: ['active-tiers'],
    queryFn: getActiveTiers,
  });

  // Use centralized subscription management
  const {
    handleSubscribe,
    handleManageSubscription,
    isLoading: isSubscriptionLoading,
  } = useSubscriptionManagement({
    companyId,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['company-subscription', companyId] });
      queryClient.invalidateQueries({ queryKey: ['company-subscription-enhanced', companyId] });

    },
  });

  // Fetch payment methods
  const fetchPaymentMethods = async () => {
    setIsLoadingPaymentMethods(true);
    try {
      const response = await getPaymentMethods();

      setPaymentMethods(response?.data?.paymentMethods || []);
    } catch (error) {
      console.error('Error fetching payment methods:', error);
      toaster.create({
        title: 'Error',
        description: 'Failed to fetch payment methods',
        type: 'error',
        duration: 3000,
      });
    } finally {
      setIsLoadingPaymentMethods(false);
    }
  };

  // Create setup intent for adding new card
  const createNewSetupIntent = async () => {
    if (!stripePromise) {
      toaster.create({
        title: 'Configuration Error',
        description: 'Stripe publishable key is not configured. Please contact support.',
        type: 'error',
        duration: 3000,
      });
      return;
    }

    try {
      const response = await createSetupIntent();
      setSetupIntent(response?.data || null);
      onAddCardOpen();
    } catch (error) {
      console.error('Error creating setup intent:', error);
      toaster.create({
        title: 'Error',
        description: 'Failed to create setup intent',
        type: 'error',
        duration: 3000,
      });
    }
  };

  // Set default payment method
  const handleSetDefaultPaymentMethod = async (paymentMethodId: string) => {
    try {
      await setDefaultPaymentMethod(paymentMethodId);
      toaster.create({
        title: 'Success',
        description: 'Default payment method updated',
        type: 'success',
        duration: 3000,
      });
      fetchPaymentMethods();
    } catch (error) {
      console.error('Error setting default payment method:', error);
      toaster.create({
        title: 'Error',
        description: 'Failed to update default payment method',
        type: 'error',
        duration: 3000,
      });
    }
  };

  // Delete payment method
  const handleDeletePaymentMethod = async (paymentMethodId: string) => {
    try {
      await deletePaymentMethod(paymentMethodId);
      toaster.create({
        title: 'Success',
        description: 'Payment method deleted',
        type: 'success',
        duration: 3000,
      });
      fetchPaymentMethods();
    } catch (error) {
      console.error('Error deleting payment method:', error);
      toaster.create({
        title: 'Error',
        description: 'Failed to delete payment method',
        type: 'error',
        duration: 3000,
      });
    }
  };

  // Load payment methods when modal opens
  useEffect(() => {
    if (isPaymentMethodsOpen) {
      fetchPaymentMethods();
    }
  }, [isPaymentMethodsOpen]);

  // Fetch invoices
  const fetchInvoices = async () => {
    setIsLoadingInvoices(true);
    try {
      const response = await getInvoices();
      setInvoices(response?.data?.invoices || []);
    } catch (error) {
      console.error('Error fetching invoices:', error);
      toaster.create({
        title: 'Error',
        description: 'Failed to fetch invoices',
        type: 'error',
        duration: 3000,
      });
    } finally {
      setIsLoadingInvoices(false);
    }
  };

  // Download invoice PDF
  const handleDownloadInvoice = async (invoice: Invoice) => {
    try {
      if (invoice.invoicePdf) {
        // Direct download from Stripe
        window.open(invoice.invoicePdf, '_blank');
      } else {
        // Fetch PDF URL from backend
        const response = await getInvoicePdfUrl(invoice.id);
        if (response?.data?.pdfUrl) {
          window.open(response.data.pdfUrl, '_blank');
        } else {
          throw new Error('PDF URL not available');
        }
      }
    } catch (error) {
      console.error('Error downloading invoice:', error);
      toaster.create({
        title: 'Error',
        description: 'Failed to download invoice PDF',
        type: 'error',
        duration: 3000,
      });
    }
  };

  // Cancel subscription mutation
  const cancelSubscriptionMutation = useMutation({
    mutationFn: () => cancelSubscription(currentSubscription?.id!),
    onSuccess: () => {
      toaster.create({
        title: 'Cancellation Scheduled',
        description:
          'Your subscription will continue until the end of the current billing period. You can reactivate it anytime before then.',
        type: 'success',
        duration: 5000,
      });
      queryClient.invalidateQueries();
      onCancelClose();
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error',
        description: error?.message || 'Failed to cancel subscription',
        type: 'error',
        duration: 3000,
      });
    },
  });

  // Reactivate subscription mutation
  const reactivateSubscriptionMutation = useMutation({
    mutationFn: () => reactivateSubscription(currentSubscription?.id!),
    onSuccess: () => {
      toaster.create({
        title: 'Success',
        description: 'Your subscription has been reactivated and will continue automatically',
        type: 'success',
        duration: 3000,
      });
      queryClient.invalidateQueries();
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Error',
        description: error?.message || 'Failed to reactivate subscription',
        type: 'error',
        duration: 3000,
      });
    },
  });

  const handleChangePlan = () => {
    onChangePlanOpen();
  };

  const handleCancelSubscription = () => {
    onCancelOpen();
  };

  const handleConfirmCancel = async () => {
    await cancelSubscriptionMutation.mutateAsync();
    queryClient.invalidateQueries();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'green';
      case 'past_due':
        return 'red';
      case 'cancelled':
        return 'gray';
      case 'expired':
        return 'orange';
      default:
        return 'gray';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return CheckCircle;
      case 'past_due':
        return AlertTriangle;
      case 'cancelled':
        return X;
      case 'expired':
        return Clock;
      default:
        return Clock;
    }
  };

  const formatCardBrand = (brand: string) => {
    return brand.charAt(0).toUpperCase() + brand.slice(1);
  };

  const formatExpiryDate = (month: number, year: number) => {
    return `${month.toString().padStart(2, '0')}/${year.toString().slice(-2)}`;
  };

  // Table field definitions
  const paymentMethodsTableFields = [
    {
      key: 'id',
      label: 'ID',
    },
    {
      key: 'card',
      label: 'Card',
      renderValue: (card: PaymentMethod['card']) => (
        <HStack>
          <Icon as={CreditCard} boxSize={4} />
          <Text>
            {formatCardBrand(card?.brand)} •••• {card.last4}
          </Text>
        </HStack>
      ),
    },
    {
      key: 'card',
      label: 'Expires',
      renderValue: (card: PaymentMethod['card']) => formatExpiryDate(card.expMonth, card.expYear),
    },
    {
      key: 'isDefault',
      label: 'Default',
      renderValue: (isDefault: boolean, mainData: PaymentMethod, data: any) =>
        isDefault ? (
          <Badge colorPalette="green" variant="subtle">
            <Icon as={Star} boxSize={3} mr={1} />
            Default
          </Badge>
        ) : (
          <ButtonComponent
            size="xs"
            variant="secondary"
            onClick={() => {
              handleSetDefaultPaymentMethod(data.id);
            }}
          >
            Set Default
          </ButtonComponent>
        ),
    },
  ];

  const onTabChange = (tab: string) => {
    if (tab === 'payment-methods') {
      fetchPaymentMethods();
    } else if (tab === 'invoices') {
      fetchInvoices();
    }
  };

  if (subscriptionLoading) {
    return (
      <Card.Root bg={cardBg} borderRadius="lg" boxShadow="md">
        <CardBody>
          <Flex justify="center" align="center" py={8}>
            <Spinner size="lg" color={accentColor} />
          </Flex>
        </CardBody>
      </Card.Root>
    );
  }

  if (!currentSubscription) {
    return (
      <Card.Root bg={cardBg} borderRadius="lg" boxShadow="md">
        <CardHeader>
          <VStack align="start" gap={2}>
            <Text fontSize="xl" fontWeight="bold" color={headingColor}>
              No Active Subscription
            </Text>
            <Text color={textColor}>Subscribe to a plan to access premium features</Text>
          </VStack>
        </CardHeader>
        <CardBody>
          <Alert.Root status="info" borderRadius="md" mb={4}>
            <AlertIndicator />
            <Box>
              <AlertTitle>Subscription Required</AlertTitle>
              <AlertDescription>You need an active subscription to access tow management features.</AlertDescription>
            </Box>
          </Alert.Root>
          <ButtonComponent
            colorPalette="blue"
            onClick={() => router.push('/checkout/subscription/required')}
            loading={isSubscriptionLoading}
          >
            <Icon as={Plus} boxSize={4} mr={2} />
            Choose a Plan
          </ButtonComponent>
        </CardBody>
      </Card.Root>
    );
  }

  return (
    <>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Card.Root bg={cardBg} borderRadius="lg" boxShadow="md">
          <CardHeader>
            {!hideHeader && (
              <Flex justify="space-between" align="center">
                <VStack align="start" gap={2}>
                  <Text fontSize="xl" fontWeight="bold" color={headingColor}>
                    Subscription Management
                  </Text>
                  <Text color={textColor}>Manage your subscription, billing, and payment methods</Text>
                </VStack>
                <HStack gap={2}>
                  <ButtonComponent size="sm" variant="secondary" colorPalette="blue" onClick={handleChangePlan}>
                    <Icon as={RefreshCw} boxSize={4} mr={2} />
                    Change Plan
                  </ButtonComponent>
                </HStack>
              </Flex>
            )}
          </CardHeader>
          <CardBody>
            <CustomTabs
              variant="enclosed"
              onChangeHandler={onTabChange}
              items={[
                {
                  title: 'Subscription Details',
                  value: 'details',
                  icon: <Settings />,
                  content: (
                    <Box>
                      <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap={6}>
                        <GridItem>
                          <VStack align="start" gap={4}>
                            <Box>
                              <Text fontSize="sm" color={textColor} mb={1}>
                                Current Plan
                              </Text>
                              <Text fontSize="lg" fontWeight="bold" color={headingColor}>
                                {currentSubscription.tierId?.name || 'N/A'}
                              </Text>
                            </Box>
                            <Box>
                              <Text fontSize="sm" color={textColor} mb={1}>
                                Status
                              </Text>
                              <HStack>
                                <Icon
                                  as={getStatusIcon(currentSubscription.status)}
                                  boxSize={4}
                                  color={`${getStatusColor(currentSubscription.status)}.500`}
                                />
                                <Badge colorPalette={getStatusColor(currentSubscription.status)} variant="subtle">
                                  {currentSubscription.status.toUpperCase()}
                                </Badge>
                              </HStack>
                            </Box>
                            <Box>
                              <Text fontSize="sm" color={textColor} mb={1}>
                                Price
                              </Text>
                              <Text fontSize="lg" fontWeight="bold" color={headingColor}>
                                {currentSubscription.tierId?.price && currentSubscription.tierId?.billingInterval
                                  ? formatPriceWithInterval(
                                      currentSubscription.tierId.price,
                                      currentSubscription.tierId.billingInterval
                                    )
                                  : 'N/A'}
                              </Text>
                            </Box>
                          </VStack>
                        </GridItem>
                        <GridItem>
                          <VStack align="start" gap={4}>
                            <Box>
                              <Text fontSize="sm" color={textColor} mb={1}>
                                Next Billing Date
                              </Text>
                              <Text fontSize="lg" fontWeight="bold" color={headingColor}>
                                {currentSubscription.currentPeriodEnd
                                  ? new Date(currentSubscription.currentPeriodEnd).toLocaleDateString()
                                  : 'N/A'}
                              </Text>
                            </Box>
                            <Box>
                              <Text fontSize="sm" color={textColor} mb={1}>
                                Subscription Start
                              </Text>
                              <Text fontSize="lg" fontWeight="bold" color={headingColor}>
                                {new Date(currentSubscription.startDate).toLocaleDateString()}
                              </Text>
                            </Box>
                            <Box>
                              <Text fontSize="sm" color={textColor} mb={1}>
                                Auto-Renewal
                              </Text>
                              <HStack>
                                <Icon
                                  as={currentSubscription.autoRenew ? CheckCircle : X}
                                  boxSize={4}
                                  color={currentSubscription.autoRenew ? 'green.500' : 'red.500'}
                                />
                                <Text color={headingColor}>{currentSubscription.autoRenew ? 'Enabled' : 'Disabled'}</Text>
                              </HStack>
                            </Box>
                          </VStack>
                        </GridItem>
                      </Grid>

                      {currentSubscription.status === 'past_due' && (
                        <Alert.Root status="error" borderRadius="md" mt={6}>
                          <AlertIndicator />
                          <Box>
                            <AlertTitle>Payment Required</AlertTitle>
                            <AlertDescription>
                              Your subscription payment failed. Please update your payment method to continue using the
                              service.
                            </AlertDescription>
                          </Box>
                        </Alert.Root>
                      )}

                      {!currentSubscription.autoRenew && currentSubscription.status === 'active' && (
                        <Alert.Root status="warning" borderRadius="md" mt={6}>
                          <AlertIndicator />
                          <Box>
                            <AlertTitle>Subscription Scheduled for Cancellation</AlertTitle>
                            <AlertDescription>
                              Your subscription is scheduled to cancel on{' '}
                              {currentSubscription.currentPeriodEnd
                                ? new Date(currentSubscription.currentPeriodEnd).toLocaleDateString()
                                : 'the end of the current period'}
                              . You can reactivate it anytime before then to continue your subscription.
                            </AlertDescription>
                          </Box>
                        </Alert.Root>
                      )}

                      <HStack gap={2} justify="flex-end" mt={6}>
                        {!currentSubscription.autoRenew && currentSubscription.status === 'active' ? (
                          <ButtonComponent
                            colorPalette="green"
                            onClick={() => reactivateSubscriptionMutation.mutate()}
                            loading={reactivateSubscriptionMutation.isPending}
                          >
                            <Icon as={CheckCircle} boxSize={4} mr={2} />
                            Reactivate Subscription
                          </ButtonComponent>
                        ) : (
                          <ButtonComponent
                            variant="secondary"
                            colorPalette="red"
                            onClick={handleCancelSubscription}
                            loading={cancelSubscriptionMutation.isPending}
                          >
                            <Icon as={X} boxSize={4} mr={2} />
                            Cancel Subscription
                          </ButtonComponent>
                        )}
                      </HStack>
                    </Box>
                  ),
                },
                {
                  title: 'Billing History',
                  value: 'billing',
                  icon: <Calendar />,
                  content: (
                    <Box>
                      <Text color={textColor} mb={4}>
                        Billing history is managed through Stripe. Click "Manage in Stripe" to view detailed billing
                        information.
                      </Text>
                      <ButtonComponent colorPalette="blue" onClick={handleManageSubscription} loading={isSubscriptionLoading}>
                        <Icon as={ExternalLink} boxSize={4} mr={2} />
                        View Billing History in Stripe
                      </ButtonComponent>
                    </Box>
                  ),
                },
                {
                  title: 'Payment Methods',
                  value: 'payment-methods',
                  icon: <CreditCard />,
                  content: (
                    <Box>
                      <CustomTable
                        tableId="payment-methods-table"
                        resizable={true}
                        cardLess
                        header="Payment Methods"
                        headerAction={
                          <ButtonComponent size="sm" colorPalette="blue" onClick={createNewSetupIntent}>
                            <Icon as={Plus} boxSize={4} mr={2} />
                            Add Card
                          </ButtonComponent>
                        }
                        fields={paymentMethodsTableFields}
                        items={paymentMethods}
                        isLoading={isLoadingPaymentMethods}
                        emptyState={
                          <Alert.Root status="info" borderRadius="md">
                            <AlertIndicator />
                            <Box>
                              <AlertTitle>No Payment Methods</AlertTitle>
                              <AlertDescription>Add a payment method to manage your subscription billing.</AlertDescription>
                            </Box>
                          </Alert.Root>
                        }
                        action={(pm: PaymentMethod) => {
                          return (
                            <HStack>
                              {!pm.isDefault && (
                                <Tooltip.Root>
                                  <Tooltip.Trigger asChild>
                                    <IconButton
                                      aria-label="Set as default"
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => handleSetDefaultPaymentMethod(pm.id)}
                                    >
                                      <Star />
                                    </IconButton>
                                  </Tooltip.Trigger>
                                  <Tooltip.Content>Set as default</Tooltip.Content>
                                </Tooltip.Root>
                              )}
                              <Tooltip.Root>
                                <Tooltip.Trigger asChild>
                                  <IconButton
                                    aria-label="Delete card"
                                    size="sm"
                                    variant="ghost"
                                    colorPalette="red"
                                    onClick={() => handleDeletePaymentMethod(pm.id)}
                                  >
                                    <Trash2 />
                                  </IconButton>
                                </Tooltip.Trigger>
                                <Tooltip.Content>Delete card</Tooltip.Content>
                              </Tooltip.Root>
                            </HStack>
                          );
                        }}
                      />
                    </Box>
                  ),
                },
                {
                  title: 'Invoices',
                  value: 'invoices',
                  icon: <DollarSign />,
                  content: (
                    <Box>
                      <CustomTable
                        tableId="invoices-table"
                        resizable={true}
                        cardLess
                        header="Invoices"
                        fields={[
                          {
                            key: 'number',
                            label: 'Invoice #',
                            renderValue: (number: string | null) => number || 'N/A',
                          },
                          {
                            key: 'amount',
                            label: 'Amount',
                            renderValue: (amount: number | null | undefined, invoice: Invoice) => {
                              const safeAmount = typeof amount === 'number' && !isNaN(amount) ? amount : 0;
                              const safeCurrency = invoice?.currency || getCurrency();
                              return (
                                <Text fontWeight="bold">
                                  {safeCurrency} {safeAmount?.toFixed(2)}
                                </Text>
                              );
                            },
                          },
                          {
                            key: 'status',
                            label: 'Status',
                            renderValue: (status: string | null | undefined) => {
                              const safeStatus = status || 'draft';
                              const statusColor = safeStatus === 'paid' ? 'green' : safeStatus === 'open' ? 'blue' : 'red';
                              return (
                                <Badge colorPalette={statusColor} variant="subtle">
                                  {safeStatus.toUpperCase()}
                                </Badge>
                              );
                            },
                          },
                          {
                            key: 'created',
                            label: 'Date',
                            renderValue: (created: string | null | undefined) => {
                              if (!created) return 'N/A';
                              try {
                                return new Date(created).toLocaleDateString();
                              } catch {
                                return 'N/A';
                              }
                            },
                          },
                          {
                            key: 'periodStart',
                            label: 'Period',
                            renderValue: (periodStart: string | null | undefined, _: any, invoice: Invoice) => {
                              if (!periodStart || !invoice?.periodEnd) return 'N/A';
                              try {
                                const startDate = new Date(periodStart).toLocaleDateString();
                                const endDate = new Date(invoice?.periodEnd).toLocaleDateString();
                                return `${startDate} - ${endDate}`;
                              } catch {
                                return 'N/A';
                              }
                            },
                          },
                        ]}
                        items={invoices}
                        isLoading={isLoadingInvoices}
                        emptyState={
                          <Alert.Root status="info" borderRadius="md">
                            <AlertIndicator />
                            <Box>
                              <AlertTitle>No Invoices</AlertTitle>
                              <AlertDescription>
                                Invoices will appear here once your subscription payments are processed.
                              </AlertDescription>
                            </Box>
                          </Alert.Root>
                        }
                        action={(invoice: Invoice) => {
                          return (
                            <HStack zIndex={0}>
                              {invoice.invoicePdf || invoice.hostedInvoiceUrl ? (
                                <>
                                  <Tooltip.Root>
                                    <Tooltip.Trigger asChild>
                                      <IconButton
                                        aria-label="Download invoice"
                                        size="sm"
                                        variant="ghost"
                                        colorPalette="blue"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleDownloadInvoice(invoice);
                                        }}
                                      >
                                        <Download />
                                      </IconButton>
                                    </Tooltip.Trigger>
                                    <Tooltip.Content>Download PDF</Tooltip.Content>
                                  </Tooltip.Root>
                                </>
                              ) : null}
                            </HStack>
                          );
                        }}
                      />
                    </Box>
                  ),
                },
              ]}
            />
          </CardBody>
        </Card.Root>
      </motion.div>

      {currentSubscription && companyId && (
        <ChangeSubscriptionPlanModal
          isOpen={isChangePlanOpen}
          onClose={onChangePlanClose}
          currentSubscription={currentSubscription}
          availableTiers={availableTiers ?? undefined}
          tiersLoading={tiersLoading}
          subscriptionId={currentSubscription.id}
          companyId={companyId}
        />
      )}

      {/* Cancel Subscription Modal */}
      <DialogComponent isOpen={isCancelOpen} onOpenChange={onCancelClose} title="Cancel Subscription" size="lg">
        <VStack align="stretch" gap={4}>
          <Alert.Root status="info" borderRadius="md">
            <AlertIndicator />
            <Box>
              <AlertTitle>Subscription Cancellation</AlertTitle>
              <AlertDescription>
                <strong>Your subscription will continue until the end of your current billing period</strong>. After that,
                access to premium features will be revoked. You can reactivate your subscription anytime before the end date
                at no additional charge.
              </AlertDescription>
            </Box>
          </Alert.Root>
          {currentSubscription?.currentPeriodEnd && (
            <Box p={4} bg="blue.50" borderRadius="md" border="1px solid" borderColor="blue.200">
              <Text fontSize="sm" fontWeight="bold" color="blue.900" mb={2}>
                You'll continue to have access until:
              </Text>
              <Text fontSize="lg" fontWeight="bold" color="blue.700">
                {new Date(currentSubscription.currentPeriodEnd).toLocaleDateString()}
              </Text>
            </Box>
          )}
        </VStack>
        <MainFooter>
          <HStack gap={2}>
            <ButtonComponent variant="secondary" onClick={onCancelClose}>
              Keep Subscription
            </ButtonComponent>
            <ButtonComponent
              colorPalette="orange"
              onClick={handleConfirmCancel}
              loading={cancelSubscriptionMutation.isPending}
            >
              Schedule Cancellation
            </ButtonComponent>
          </HStack>
        </MainFooter>
      </DialogComponent>

      {/* Add Card Modal */}
      {stripePromise && setupIntent?.clientSecret && (
        <Elements stripe={stripePromise} options={{ clientSecret: setupIntent.clientSecret }}>
          <AddCardForm
            isOpen={isAddCardOpen}
            onClose={() => {
              onAddCardClose();
              setSetupIntent(null);
            }}
            onSuccess={() => {
              onAddCardClose();
              setSetupIntent(null);
              fetchPaymentMethods();
            }}
          />
        </Elements>
      )}
    </>
  );
};

// Add Card Form Component
interface AddCardFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const AddCardForm: React.FC<AddCardFormProps> = ({ isOpen, onClose, onSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Theme-aware colors
  const paymentElementBorderColor = useChakraColorModeValue('gray.200', 'gray.600');
  const paymentElementTextColor = useChakraColorModeValue('gray.600', 'gray.400');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const { error: confirmError } = await stripe.confirmSetup({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/dashboard`,
        },
        redirect: 'if_required',
      });

      if (confirmError) {
        setError(confirmError.message || 'An error occurred');
        setIsProcessing(false);
      } else {
        toaster.create({
          title: 'Success',
          description: 'Payment method added successfully',
          type: 'success',
          duration: 3000,
        });
        onSuccess();
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while adding the card');
      setIsProcessing(false);
    }
  };

  return (
    <DialogComponent isOpen={isOpen} onOpenChange={onClose} title="Add Payment Method" size="md">
      <form onSubmit={handleSubmit}>
        <VStack align="stretch" gap={4}>
          {error && (
            <Alert.Root status="error" borderRadius="md">
              <AlertIndicator />
              <Box>
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Box>
            </Alert.Root>
          )}

          <Box p={4} borderWidth={1} borderRadius="md" borderColor={paymentElementBorderColor}>
            <PaymentElement />
          </Box>

          <Text fontSize="sm" color={paymentElementTextColor}>
            Your card will be securely saved for future payments.
          </Text>
        </VStack>
        <MainFooter>
          <HStack gap={2}>
            <ButtonComponent variant="secondary" onClick={onClose} disabled={isProcessing}>
              Cancel
            </ButtonComponent>
            <ButtonComponent colorPalette="blue" type="submit" loading={isProcessing} disabled={!stripe || isProcessing}>
              Add Card
            </ButtonComponent>
          </HStack>
        </MainFooter>
      </form>
    </DialogComponent>
  );
};
