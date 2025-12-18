'use client';

import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Box,
  Button,
  Card,
  CardBody,
  CardHeader,
  Checkbox,
  Code,
  Grid,
  HStack,
  Heading,
  Kbd,
  Spinner,
  Switch,
  Text,
  VStack,
} from '@chakra-ui/react';
import { useThemeColors, useThemePatterns } from '@/app/_utils/theme';

import dynamic from 'next/dynamic';

// Dynamic imports for better performance
const PageSEO = dynamic(() => import('@/app/_components/SEO/PageSEO').then(mod => ({ default: mod.PageSEO })), {
  loading: () => null,
  ssr: true
});

const InputComponent = dynamic(() => import('@/components/Inputs/CustomInputField'), {
  loading: () => (
    <Box h="40px" w="200px" bg="gray.100" borderRadius="md" />
  ),
  ssr: false
});

const ThemeToggle = dynamic(() => import('@/app/_components/ThemeToggle').then(mod => ({ default: mod.ThemeToggle })), {
  loading: () => (
    <Box h="32px" w="32px" bg="gray.200" borderRadius="md" />
  ),
  ssr: false
});

const ThemedCard = ({ children, ...rest }: { children: React.ReactNode } & any) => {
  return <Card.Root {...rest}> {children}</Card.Root>;
};
const ThemedHeading = ({ children, ...rest }: { children: React.ReactNode } & any) => {
  return (
    <>
      <PageSEO page="theme-demo" />
      
    <Heading size="xl" {...rest}>
      {children}
    </Heading>
    </>
  );
};
const ThemedText = ({ children, ...rest }: { children: React.ReactNode } & any) => {
  return (
    <>
      <PageSEO page="theme-demo" />
      
    <Text {...rest}>{children}</Text>
    </>
  );
};
export default function ThemeDemo() {
  const colors = useThemeColors();
  const patterns = useThemePatterns();

  return (
    <>
      <PageSEO page="theme-demo" />
      
    <Box minH="100vh" bg={colors.bg.secondary}>
      <Box p={8}>
        <VStack gap={8} align="stretch">
          {/* Theme Toggle Section */}
          <ThemedCard>
            <VStack gap={4} align="stretch">
              <ThemedHeading size="xl">Theme Controls</ThemedHeading>
              <HStack gap={4} wrap="wrap">
                <ThemeToggle />
              </HStack>
            </VStack>
          </ThemedCard>

          {/* Typography Section */}
          <ThemedCard>
            <VStack gap={6} align="stretch">
              <ThemedHeading size="xl">Typography</ThemedHeading>

              <VStack gap={4} align="stretch">
                <ThemedHeading size="2xl">Main Heading</ThemedHeading>
                <ThemedHeading size="xl">Section Heading</ThemedHeading>
                <ThemedHeading size="lg">Subsection Heading</ThemedHeading>

                <ThemedText variant="default">
                  This is default text with proper contrast in both light and dark modes.
                </ThemedText>
                <ThemedText variant="muted">This is muted text that provides secondary information.</ThemedText>
                <ThemedText variant="subtle">This is subtle text for less important details.</ThemedText>
                <ThemedText variant="disabled">This is disabled text for inactive elements.</ThemedText>
              </VStack>
            </VStack>
          </ThemedCard>

          {/* Color Palette Section */}
          <ThemedCard>
            <VStack gap={6} align="stretch">
              <ThemedHeading size="xl">Color Palette</ThemedHeading>

              <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }} gap={4}>
                <VStack gap={2}>
                  <Box
                    w="full"
                    h="20"
                    bg={colors.bg.primary}
                    borderRadius="md"
                    border="1px"
                    borderColor={colors.border.primary}
                  />
                  <Text fontSize="sm" color={colors.text.secondary}>
                    Primary Background
                  </Text>
                </VStack>
                <VStack gap={2}>
                  <Box
                    w="full"
                    h="20"
                    bg={colors.bg.secondary}
                    borderRadius="md"
                    border="1px"
                    borderColor={colors.border.primary}
                  />
                  <Text fontSize="sm" color={colors.text.secondary}>
                    Secondary Background
                  </Text>
                </VStack>
                <VStack gap={2}>
                  <Box
                    w="full"
                    h="20"
                    bg={colors.bg.muted}
                    borderRadius="md"
                    border="1px"
                    borderColor={colors.border.primary}
                  />
                  <Text fontSize="sm" color={colors.text.secondary}>
                    Muted Background
                  </Text>
                </VStack>
                <VStack gap={2}>
                  <Box
                    w="full"
                    h="20"
                    bg={colors.bg.subtle}
                    borderRadius="md"
                    border="1px"
                    borderColor={colors.border.primary}
                  />
                  <Text fontSize="sm" color={colors.text.secondary}>
                    Subtle Background
                  </Text>
                </VStack>
              </Grid>
            </VStack>
          </ThemedCard>

          {/* Status Colors Section */}
          <ThemedCard>
            <VStack gap={6} align="stretch">
              <ThemedHeading size="xl">Status Colors</ThemedHeading>

              <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)' }} gap={4}>
                <Alert.Root status="success" borderRadius="md">
                  <Alert.Indicator />
                  <Box>
                    <AlertTitle>Success!</AlertTitle>
                    <AlertDescription>This is a success message with proper theming.</AlertDescription>
                  </Box>
                </Alert.Root>

                <Alert.Root status="warning" borderRadius="md">
                  <Alert.Indicator />
                  <Box>
                    <AlertTitle>Warning!</AlertTitle>
                    <AlertDescription>This is a warning message with proper theming.</AlertDescription>
                  </Box>
                </Alert.Root>

                <Alert.Root status="error" borderRadius="md">
                  <Alert.Indicator />
                  <Box>
                    <AlertTitle>Error!</AlertTitle>
                    <AlertDescription>This is an error message with proper theming.</AlertDescription>
                  </Box>
                </Alert.Root>

                <Alert.Root status="info" borderRadius="md">
                  <Alert.Indicator />
                  <Box>
                    <AlertTitle>Info</AlertTitle>
                    <AlertDescription>This is an info message with proper theming.</AlertDescription>
                  </Box>
                </Alert.Root>
              </Grid>
            </VStack>
          </ThemedCard>

          {/* Interactive Elements Section */}
          <ThemedCard>
            <VStack gap={6} align="stretch">
              <ThemedHeading size="xl">Interactive Elements</ThemedHeading>

              <VStack gap={4} align="stretch">
                <HStack gap={4} wrap="wrap">
                  <Button {...patterns.button.primary}>Primary Button</Button>
                  <Button {...patterns.button.secondary}>Secondary Button</Button>
                  <Button {...patterns.button.ghost}>Ghost Button</Button>
                </HStack>

                <HStack gap={4} wrap="wrap">
                  <Badge colorPalette="blue">Blue Badge</Badge>
                  <Badge colorPalette="green">Green Badge</Badge>
                  <Badge colorPalette="red">Red Badge</Badge>
                  <Badge colorPalette="purple">Purple Badge</Badge>
                </HStack>

                <HStack gap={4} wrap="wrap">
                  <Switch.Root defaultChecked />
                  <Checkbox.Root defaultChecked>Checkbox</Checkbox.Root>
                  <Box w="200px" h="4" bg={colors.bg.primary} borderRadius="md" />
                </HStack>
              </VStack>
            </VStack>
          </ThemedCard>

          {/* Form Elements Section */}
          <ThemedCard>
            <VStack gap={6} align="stretch">
              <ThemedHeading size="xl">Form Elements</ThemedHeading>

              <VStack gap={4} align="stretch">
                <InputComponent placeholder="Enter your name" {...patterns.input.default} />
                <InputComponent type="textarea" placeholder="Enter your message" {...patterns.input.default} />
                {/* <Select.Root collection={[]} {...patterns.input.default}>
                  <Select.Item value="option1">Option 1</Select.Item>
                  <Select.Item value="option2">Option 2</Select.Item>
                  <Select.Item value="option3">Option 3</Select.Item>
                </Select.Root> */}
              </VStack>
            </VStack>
          </ThemedCard>

          {/* Code and Text Elements */}
          <ThemedCard>
            <VStack gap={6} align="stretch">
              <ThemedHeading size="xl">Code & Text Elements</ThemedHeading>

              <VStack gap={4} align="stretch">
                <Code colorPalette="blue" p={2} borderRadius="md">
                  const theme = useThemeColors();
                </Code>

                <HStack gap={2}>
                  <Text>Press</Text>
                  <Kbd>Ctrl</Kbd>
                  <Text>+</Text>
                  <Kbd>C</Kbd>
                  <Text>to copy</Text>
                </HStack>

                <Box h="1px" bg={colors.border.primary} />

                <Text fontSize="sm" color={colors.text.muted}>
                  This demonstrates how all text elements adapt to the current theme mode.
                </Text>
              </VStack>
            </VStack>
          </ThemedCard>

          {/* Card Variants Section */}
          <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }} gap={6}>
            <Card.Root {...patterns.card.default}>
              <CardHeader>
                <Heading size="md">Default Card</Heading>
              </CardHeader>
              <CardBody>
                <Text>This is a default card with standard styling.</Text>
              </CardBody>
            </Card.Root>

            <Card.Root {...patterns.card.elevated}>
              <CardHeader>
                <Heading size="md">Elevated Card</Heading>
              </CardHeader>
              <CardBody>
                <Text>This is an elevated card with more prominent shadow.</Text>
              </CardBody>
            </Card.Root>

            <Card.Root {...patterns.card.subtle}>
              <CardHeader>
                <Heading size="md">Flat Card</Heading>
              </CardHeader>
              <CardBody>
                <Text>This is a flat card with subtle background.</Text>
              </CardBody>
            </Card.Root>
          </Grid>
        </VStack>
      </Box>
    </Box>
    </>
  );
}
