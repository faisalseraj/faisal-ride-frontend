'use client';

import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from 'chart.js';
import { Bar, Doughnut, Pie } from 'react-chartjs-2';
import { Box, Card, CardBody, CardHeader, Skeleton as ChakraSkeleton, Heading, SimpleGrid, Text } from '@chakra-ui/react';
import {
  getDashboardCases,
  getDashboardImageStats,
  getDashboardOpenAIOCR,
  getDashboardReasoningTokens,
  getLicenseProcessingExtremes,
} from '@/app/_services/licenseProcessing.service';

import { useColorModeValue } from '@/components/ui/color-mode';
import { useQuery } from '@tanstack/react-query';

// Register Chart.js components
ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

// Reusable Skeleton
const Skeleton = ({ loading, children }: { loading: boolean; children: React.ReactNode }) => {
  if (loading) return <ChakraSkeleton bg={'gray.500'} height={'200px'} width={'100%'} borderRadius="xl" />;
  return <>{children}</>;
};

// Reasoning Tokens - Bar Chart
const ReasoningTokensCard = () => {
  const { isLoading, data } = useQuery({
    queryKey: ['dashboard-reasoning-tokens'],
    queryFn: getDashboardReasoningTokens,
    staleTime: Infinity,
  });

  const chartData = {
    labels: data?.map((d) => d.tool.toUpperCase()),
    datasets: [
      {
        label: 'Tokens Used',
        data: data?.map((d) => d.totalTokens),
        backgroundColor: ['#3182ce', '#805ad5', '#38a169'],
      },
    ],
  };

  return (
    <Card.Root bg="white" color="black" shadow="md" borderRadius="2xl">
      <CardHeader>
        <Heading size="md" fontWeight="bolder">
          AI Reasoning Tokens
        </Heading>
      </CardHeader>
      <CardBody>
        <Skeleton loading={isLoading}>
          <Box h="300px" display={'flex'} alignItems={'center'} justifyContent={'center'}>
            <Bar data={chartData} />
          </Box>
        </Skeleton>
      </CardBody>
    </Card.Root>
  );
};

// OpenAI OCR - Pie Chart
const OpenAIOCRCard = () => {
  const { isLoading, data } = useQuery({
    queryKey: ['dashboard-openai-ocr'],
    queryFn: getDashboardOpenAIOCR,
    staleTime: Infinity,
  });

  const chartData = {
    labels: data?.map((d) => d.ocrType.toUpperCase()),
    datasets: [
      {
        label: 'Images Processed',
        data: data?.map((d) => d.totalImagesProcessed),
        backgroundColor: ['#63b3ed', '#d53f8c', '#48bb78'],
      },
    ],
  };

  return (
    <Card.Root bg="white" color="black" shadow="md" borderRadius="2xl">
      <CardHeader>
        <Heading size="md" fontWeight="bolder">
          OpenAI OCR Usage
        </Heading>
      </CardHeader>
      <CardBody>
        <Skeleton loading={isLoading}>
          <Box h="300px" display={'flex'} alignItems={'center'} justifyContent={'center'}>
            <Pie data={chartData} />
          </Box>
        </Skeleton>
      </CardBody>
    </Card.Root>
  );
};

// Case Summary - Doughnut Chart
const CaseSummaryCard = () => {
  const { isLoading, data } = useQuery({
    queryKey: ['dashboard-case-summary'],
    queryFn: getDashboardCases,
    staleTime: Infinity,
  });

  const chartData = {
    labels: ['Positive Cases', 'Negative Cases'],
    datasets: [
      {
        label: 'Cases',
        data: data ? [data.positiveCases, data.negativeCases] : [],
        backgroundColor: ['#38a169', '#e53e3e'],
      },
    ],
  };

  return (
    <Card.Root bg="white" color="black" shadow="md" borderRadius="2xl">
      <CardHeader>
        <Heading size="md" fontWeight="bolder">
          Case Summary
        </Heading>
      </CardHeader>
      <CardBody>
        <Skeleton loading={isLoading}>
          <Box h="300px" display={'flex'} alignItems={'center'} justifyContent={'center'}>
            <Doughnut data={chartData} />
          </Box>
        </Skeleton>
      </CardBody>
    </Card.Root>
  );
};

// Image Stats - Plain Text
const ImageStatsCard = () => {
  const { isLoading, data } = useQuery({
    queryKey: ['dashboard-image-stats'],
    queryFn: getDashboardImageStats,
    staleTime: Infinity,
  });

  return (
    <Card.Root bg="white" color="black" shadow="md" borderRadius="2xl">
      <CardHeader>
        <Heading size="md" fontWeight="bolder">
          Image Processing
        </Heading>
      </CardHeader>
      <CardBody>
        <Skeleton loading={isLoading}>
          <Text fontSize="lg">Total Images: {data?.totalPics}</Text>
          <Text fontSize="lg">Licenses Processed: {data?.totalLicensesProcessed}</Text>
        </Skeleton>
      </CardBody>
    </Card.Root>
  );
};

export const StatisticsExtremesCard = () => {
  const { isLoading, data } = useQuery({
    queryKey: ['license-processing-extremes'],
    queryFn: getLicenseProcessingExtremes,
    staleTime: Infinity,
  });

  return (
    <SimpleGrid columns={{ base: 1, md: 2 }} gap={6}>
      <Card.Root bg="white" color="black" shadow="md" borderRadius="2xl">
        <CardHeader>
          <Heading size="md" fontWeight="bolder">
            Highest Stats
          </Heading>
        </CardHeader>
        <CardBody>
          <Skeleton loading={isLoading}>
            <Text>
              <b>Reasoning Tool:</b> {data?.highest.reasoningTool.tool.toUpperCase()} - {data?.highest.reasoningTool.value}{' '}
              tokens
            </Text>
            <Text>
              <b>OCR Type:</b> {data?.highest.ocr.ocrType.toUpperCase()} - {data?.highest.ocr.value} images
            </Text>
            <Text>
              <b>Most Positive Cases:</b> {data?.highest.positiveCases.user} - {data?.highest.positiveCases.value}
            </Text>
            <Text>
              <b>Most Negative Cases:</b> {data?.highest.negativeCases.user} - {data?.highest.negativeCases.value}
            </Text>
          </Skeleton>
        </CardBody>
      </Card.Root>

      <Card.Root bg="white" color="black" shadow="md" borderRadius="2xl">
        <CardHeader>
          <Heading size="md" fontWeight="bolder">
            Lowest Stats
          </Heading>
        </CardHeader>
        <CardBody>
          <Skeleton loading={isLoading}>
            <Text>
              <b>Reasoning Tool:</b> {data?.lowest.reasoningTool.tool.toUpperCase()} - {data?.lowest.reasoningTool.value}{' '}
              tokens
            </Text>
            <Text>
              <b>OCR Type:</b> {data?.lowest.ocr.ocrType.toUpperCase()} - {data?.lowest.ocr.value} images
            </Text>
            <Text>
              <b>Fewest Positive Cases:</b> {data?.lowest.positiveCases.user} - {data?.lowest.positiveCases.value}
            </Text>
            <Text>
              <b>Fewest Negative Cases:</b> {data?.lowest.negativeCases.user} - {data?.lowest.negativeCases.value}
            </Text>
          </Skeleton>
        </CardBody>
      </Card.Root>
    </SimpleGrid>
  );
};

// 🧩 Main Dashboard Grid
export const LicenseProcessingDashboard = () => {
  const bg = useColorModeValue('gray.50', 'gray.800');

  return (
    <Box minH="100vh" py={8} px={{ base: 4, md: 8 }}>
      <StatisticsExtremesCard />
      <SimpleGrid mt={6} columns={{ base: 1, md: 2 }} gap={6}>
        <ReasoningTokensCard />
        <OpenAIOCRCard />
        <CaseSummaryCard />
        <ImageStatsCard />
      </SimpleGrid>
    </Box>
  );
};
