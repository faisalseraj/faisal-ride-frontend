'use client';

import {
  Box,
  Card,
  CardBody,
  Container,
  Flex,
  Heading,
  Icon,
  Text,
  VStack
} from '@chakra-ui/react';
import { CheckCircle, Home, RefreshCw, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import ButtonComponent from '@/components/Buttons/Button';
import { motion } from 'framer-motion';
import { toaster } from '@/components/ui/toaster';
import { useColorModeValue } from '@/components/ui/color-mode';
import { verifyCheckoutSession } from '@/app/_services/stripe.service';

interface SubscriptionData {
  tierName: string;
  price: number;
  billingInterval: string;
  status: string;
  startDate: string;
  endDate: string;
}

export const SubscriptionSuccessPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  
  const [isLoading, setIsLoading] = useState(true);
  const [subscriptionData, setSubscriptionData] = useState<SubscriptionData | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Theme-aware colors
  const bgColor = useColorModeValue('gray.50', 'gray.900');
  const cardBg = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.600', 'gray.300');
  const headingColor = useColorModeValue('gray.800', 'gray.100');
  const successColor = useColorModeValue('green.500', 'green.400');
  const accentColor = useColorModeValue('blue.500', 'blue.400');

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.6,
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut" as const
      }
    }
  };

  const successIconVariants = {
    hidden: { scale: 0, rotate: -180 },
    visible: {
      scale: 1,
      rotate: 0,
      transition: {
        duration: 0.8,
        ease: "easeOut" as const,
        type: "spring" as const,
        stiffness: 200
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.8, y: 50 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        duration: 0.7,
        ease: "easeOut" as const,
        type: "spring" as const,
        stiffness: 100
      }
    }
  };

  const buttonVariants = {
    hover: {
      scale: 1.05,
      y: -2,
      transition: {
        duration: 0.2,
        ease: "easeInOut" as const
      }
    },
    tap: {
      scale: 0.95,
      transition: {
        duration: 0.1
      }
    }
  };

  const pulseVariants = {
    pulse: {
      scale: [1, 1.1, 1],
      transition: {
        duration: 2,
        repeat: Infinity,
        ease: "easeInOut" as const
      }
    }
  };

  useEffect(() => {
    if (!sessionId) {
      setError('No session ID provided');
      setIsLoading(false);
      return;
    }

    const processSubscription = async () => {
      try {
        setIsLoading(true);
        
        // Call API service to verify session and get subscription details
        const response = await verifyCheckoutSession(sessionId);
        const { subscription } = response?.data || {};
        if (!subscription) {
          throw new Error('No subscription data received');
        }

        
        setSubscriptionData({
          tierName: subscription.tierName,
          price: subscription.price,
          billingInterval: subscription.billingInterval,
          status: subscription.status,
          startDate: new Date(subscription.startDate).toLocaleDateString(),
          endDate: new Date(subscription.endDate).toLocaleDateString(),
        });

        toaster.create({
          title: 'Subscription Successful!',
          description: 'Your subscription has been activated successfully.',
          type: 'success',
          duration: 5000,
        });
      } catch (err: any) {
        console.error('Error processing subscription:', err);
        setError(err.message || 'Failed to process subscription. Please contact support.');
        toaster.create({
          title: 'Error',
          description: err.message || 'Failed to process subscription. Please contact support.',
          type: 'error',
          duration: 5000,
        });
      } finally {
        setIsLoading(false);
      }
    };

    processSubscription();
  }, [sessionId]);

  const handleGoToDashboard = () => {
    router.push('/dashboard');
  };

  const handleRetry = () => {
    window.location.reload();
  };

  if (isLoading) {
    return (
      <Box minH="100vh" bg={bgColor} py={20}>
        <Container maxW="4xl" px={4}>
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <VStack gap={8} textAlign="center">
              <motion.div
                variants={pulseVariants}
                animate="pulse"
              >
                <Box
                  p={6}
                  bg={useColorModeValue('blue.50', 'blue.900')}
                  borderRadius="full"
                  border="2px solid"
                  borderColor={useColorModeValue('blue.200', 'blue.700')}
                >
                  <Icon as={Zap} boxSize={12} color={accentColor} />
                </Box>
              </motion.div>
              
              <motion.div variants={itemVariants}>
                <VStack gap={4}>
                  <Heading size="lg" color={headingColor}>
                    Processing Your Subscription
                  </Heading>
                  <Text color={textColor} maxW="600px">
                    Please wait while we verify your payment and activate your subscription...
                  </Text>
                </VStack>
              </motion.div>

              <motion.div
                variants={itemVariants}
                style={{ marginTop: '2rem' }}
              >
                <Flex gap={2} justify="center">
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.5, 1, 0.5]
                      }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        delay: i * 0.2,
                        ease: "easeInOut"
                      }}
                    >
                      <Box
                        w={3}
                        h={3}
                        bg={accentColor}
                        borderRadius="full"
                      />
                    </motion.div>
                  ))}
                </Flex>
              </motion.div>
            </VStack>
          </motion.div>
        </Container>
      </Box>
    );
  }

  if (error) {
    return (
      <Box minH="100vh" bg={bgColor} py={20}>
        <Container maxW="4xl" px={4}>
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <VStack gap={8} textAlign="center">
              <motion.div
                variants={successIconVariants}
                animate={{
                  rotate: [0, -10, 10, -10, 0],
                  scale: [1, 1.1, 1]
                }}
                transition={{
                  duration: 0.6,
                  ease: "easeInOut"
                }}
              >
                <Box
                  p={6}
                  bg={useColorModeValue('red.50', 'red.900')}
                  borderRadius="full"
                  border="2px solid"
                  borderColor={useColorModeValue('red.200', 'red.700')}
                >
                  <Icon as={RefreshCw} boxSize={12} color={useColorModeValue('red.500', 'red.400')} />
                </Box>
              </motion.div>
              
              <motion.div variants={itemVariants}>
                <VStack gap={4}>
                  <Heading size="lg" color={headingColor}>
                    Subscription Processing Error
                  </Heading>
                  <Text color={textColor} maxW="600px">
                    {error}
                  </Text>
                </VStack>
              </motion.div>

              <motion.div variants={itemVariants}>
                <Flex gap={4} wrap="wrap" justify="center">
                  <motion.div
                    variants={buttonVariants}
                    whileHover="hover"
                    whileTap="tap"
                  >
                    <ButtonComponent
                      colorPalette="blue"
                      onClick={handleRetry}
                      leftIcon={<Icon as={RefreshCw} boxSize={4} />}
                    >
                      Try Again
                    </ButtonComponent>
                  </motion.div>
                  <motion.div
                    variants={buttonVariants}
                    whileHover="hover"
                    whileTap="tap"
                  >
                    <ButtonComponent
                      variant="outline"
                      onClick={handleGoToDashboard}
                      leftIcon={<Icon as={Home} boxSize={4} />}
                    >
                      Go to Dashboard
                    </ButtonComponent>
                  </motion.div>
                </Flex>
              </motion.div>
            </VStack>
          </motion.div>
        </Container>
      </Box>
    );
  }

  return (
    <Box minH="100vh" bg={bgColor} py={20}>
      <Container maxW="4xl" px={4}>
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <VStack gap={8} textAlign="center">
            {/* Success Icon with Confetti Effect */}
            <motion.div
              variants={successIconVariants}
              animate={{
                scale: [1, 1.1, 1],
                rotate: [0, 5, -5, 0]
              }}
              transition={{
                duration: 2,
                ease: "easeInOut",
                repeat: Infinity,
                repeatDelay: 3
              }}
            >
              <Box
                p={6}
                bg={useColorModeValue('green.50', 'green.900')}
                borderRadius="full"
                border="2px solid"
                borderColor={useColorModeValue('green.200', 'green.700')}
                position="relative"
                overflow="hidden"
              >
                <Icon as={CheckCircle} boxSize={12} color={successColor} />
                
                {/* Sparkle Effects */}
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <motion.div
                    key={i}
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      width: '4px',
                      height: '4px',
                      background: successColor,
                      borderRadius: '50%'
                    }}
                    animate={{
                      x: [0, Math.cos(i * 60 * Math.PI / 180) * 100],
                      y: [0, Math.sin(i * 60 * Math.PI / 180) * 100],
                      opacity: [1, 0],
                      scale: [0, 1, 0]
                    }}
                    transition={{
                      duration: 1.5,
                      delay: i * 0.1,
                      ease: "easeOut"
                    }}
                  />
                ))}
              </Box>
            </motion.div>

            {/* Success Message */}
            <motion.div variants={itemVariants}>
              <VStack gap={4}>
                <Heading size="xl" color={headingColor}>
                  Subscription Activated Successfully!
                </Heading>
                <Text color={textColor} fontSize="lg" maxW="600px">
                  Welcome to the platform! Your subscription is now active and you have full access to all features.
                </Text>
              </VStack>
            </motion.div>

          {/* Subscription Details */}
          {subscriptionData && (
            <motion.div
              variants={cardVariants}
              whileHover={{
                scale: 1.02,
                transition: { duration: 0.2 }
              }}
            >
              <Card.Root
                bg={cardBg}
                borderRadius="xl"
                boxShadow="xl"
                border={`2px solid ${successColor}`}
                maxW="500px"
                w="full"
                position="relative"
                overflow="hidden"
              >
                {/* Animated Background Gradient */}
                <motion.div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: `linear-gradient(45deg, ${successColor}20, ${accentColor}20)`,
                    opacity: 0
                  }}
                  animate={{
                    opacity: [0, 0.3, 0],
                    scale: [1, 1.05, 1]
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
                
                <CardBody p={8} position="relative" zIndex={1}>
                  <VStack gap={6}>
                    <motion.div
                      variants={itemVariants}
                      initial="hidden"
                      animate="visible"
                      transition={{ delay: 0.5 }}
                    >
                      <VStack gap={2}>
                        <Heading size="lg" color={headingColor}>
                          {subscriptionData.tierName}
                        </Heading>
                        <Text color={textColor} fontSize="sm">
                          Monthly Subscription
                        </Text>
                      </VStack>
                    </motion.div>

                    <motion.div
                      variants={itemVariants}
                      initial="hidden"
                      animate="visible"
                      transition={{ delay: 0.7 }}
                    >
                      <Box textAlign="center">
                        <motion.div
                          animate={{
                            scale: [1, 1.05, 1]
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: "easeInOut"
                          }}
                        >
                          <Text fontSize="3xl" fontWeight="bold" color={accentColor}>
                            ${subscriptionData.price}
                          </Text>
                        </motion.div>
                        <Text color={textColor} fontSize="sm">
                          per {subscriptionData.billingInterval}
                        </Text>
                      </Box>
                    </motion.div>

                    <motion.div
                      variants={itemVariants}
                      initial="hidden"
                      animate="visible"
                      transition={{ delay: 0.9 }}
                    >
                      <VStack gap={3} w="full">
                        <motion.div
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 1.1, duration: 0.5 }}
                        >
                          <Flex justify="space-between" w="full" py={2} borderBottom="1px solid" borderColor={useColorModeValue('gray.200', 'gray.600')}>
                            <Text color={textColor} fontSize="sm">
                              Status:
                            </Text>
                            <motion.div
                              animate={{
                                scale: [1, 1.1, 1]
                              }}
                              transition={{
                                duration: 1,
                                repeat: Infinity,
                                ease: "easeInOut"
                              }}
                            >
                              <Text fontWeight="semibold" color={successColor} fontSize="sm">
                                {subscriptionData.status.charAt(0).toUpperCase() + subscriptionData.status.slice(1)}
                              </Text>
                            </motion.div>
                          </Flex>
                        </motion.div>
                        
                        <motion.div
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 1.3, duration: 0.5 }}
                        >
                          <Flex justify="space-between" w="full" py={2} borderBottom="1px solid" borderColor={useColorModeValue('gray.200', 'gray.600')}>
                            <Text color={textColor} fontSize="sm">
                              Started:
                            </Text>
                            <Text fontWeight="semibold" color={headingColor} fontSize="sm">
                              {subscriptionData.startDate}
                            </Text>
                          </Flex>
                        </motion.div>
                        
                        <motion.div
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 1.5, duration: 0.5 }}
                        >
                          <Flex justify="space-between" w="full" py={2}>
                            <Text color={textColor} fontSize="sm">
                              Next billing:
                            </Text>
                            <Text fontWeight="semibold" color={headingColor} fontSize="sm">
                              {subscriptionData.endDate}
                            </Text>
                          </Flex>
                        </motion.div>
                      </VStack>
                    </motion.div>
                  </VStack>
                </CardBody>
              </Card.Root>
            </motion.div>
          )}

          {/* Action Buttons */}
          <motion.div variants={itemVariants}>
            <VStack gap={4} w="full" maxW="400px">
              <motion.div
                variants={buttonVariants}
                whileHover="hover"
                whileTap="tap"
                style={{ width: '100%' }}
              >
                <ButtonComponent
                  colorPalette="blue"
                  size="lg"
                  onClick={handleGoToDashboard}
                  w="full"
                  leftIcon={<Icon as={Home} boxSize={5} />}
                  _hover={{
                    transform: 'translateY(-2px)',
                    boxShadow: 'xl',
                  }}
                  transition="all 0.2s"
                >
                  Go to Dashboard
                </ButtonComponent>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.7, duration: 0.5 }}
              >
                <Text color={textColor} fontSize="sm" textAlign="center">
                  You can manage your subscription anytime from your dashboard.
                </Text>
              </motion.div>
            </VStack>
          </motion.div>

          {/* Additional Info */}
          <motion.div
            variants={cardVariants}
            whileHover={{
              scale: 1.01,
              transition: { duration: 0.2 }
            }}
          >
            <Card.Root bg={cardBg} borderRadius="lg" boxShadow="md" maxW="600px" w="full">
              <CardBody p={6}>
                <VStack gap={4} textAlign="center">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.9, duration: 0.5 }}
                  >
                    <Heading size="md" color={headingColor}>
                      What's Next?
                    </Heading>
                  </motion.div>
                  
                  <VStack gap={3} align="start" w="full">
                    {[
                      "Access all tow management features",
                      "Create and manage tow requests", 
                      "Real-time GPS tracking",
                      "Advanced analytics dashboard"
                    ].map((feature, index) => (
                      <motion.div
                        key={feature}
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ 
                          delay: 2.1 + (index * 0.1), 
                          duration: 0.5 
                        }}
                        whileHover={{
                          x: 5,
                          transition: { duration: 0.2 }
                        }}
                      >
                        <Flex align="center" gap={3}>
                          <motion.div
                            animate={{
                              scale: [1, 1.2, 1],
                              rotate: [0, 10, 0]
                            }}
                            transition={{
                              duration: 0.6,
                              delay: 2.3 + (index * 0.1),
                              ease: "easeOut"
                            }}
                          >
                            <Icon as={CheckCircle} boxSize={5} color={successColor} />
                          </motion.div>
                          <Text color={textColor} fontSize="sm">
                            {feature}
                          </Text>
                        </Flex>
                      </motion.div>
                    ))}
                  </VStack>
                </VStack>
              </CardBody>
            </Card.Root>
          </motion.div>
        </VStack>
        </motion.div>
      </Container>
    </Box>
  );
};
