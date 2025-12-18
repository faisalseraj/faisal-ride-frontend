'use client';

import { Box, Card, HStack, Heading, Spinner, Text, VStack } from '@chakra-ui/react';
import { Button } from '@/components/ui/button';
import { Download, FileText, Mail } from 'lucide-react';
import { ReportSpan, generateAdminReport, generateCompanyReport } from '@/app/_services/report.service';

import ButtonComponent from '@/components/Buttons/Button';
import { SimpleSelect } from '@/components/Inputs/SelectInput';
import { toaster } from '@/components/ui/toaster';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useMutation } from '@tanstack/react-query';
import { useSelf } from '@/app/_hooks/useSelf';
import { useState } from 'react';

const spanOptions = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
];

export default function ReportsPage() {
  const { self } = useSelf();
  const [selectedSpan, setSelectedSpan] = useState<ReportSpan>('weekly');

  const bgColor = useColorModeValue('#ffffff', '#1a202c');
  const borderColor = useColorModeValue('#e2e8f0', '#4a5568');
  const textColor = useColorModeValue('#1a202c', '#f7fafc');
  const secondaryTextColor = useColorModeValue('#718096', '#a0aec0');

  // Determine which report function to use based on user type
  const isAdmin = self?.userType === 'admin';
  const isTowCompanyOwner = self?.userType === 'tow-company-owner';
  const isTowCompanyManager = self?.userType === 'tow-company-manager';
  const canGenerateCompanyReport = isTowCompanyOwner || isTowCompanyManager;
  const canGenerateReport = isAdmin || canGenerateCompanyReport;

  const generateReport = isAdmin ? generateAdminReport : generateCompanyReport;

  const { mutate: generateReportMutation, isPending } = useMutation({
    mutationFn: (span: ReportSpan) => generateReport(span),
    onSuccess: (data) => {
      if (data) {
        toaster.create({
          title: 'Report Generated Successfully',
          description: data.emailSent
            ? `Report has been generated and sent to your email (${self?.email}).`
            : 'Report has been generated. Please check your email.',
          type: 'success',
          duration: 5000,
        });
      }
    },
    onError: (error: any) => {
      toaster.create({
        title: 'Failed to Generate Report',
        description: error?.message || 'An error occurred while generating the report. Please try again.',
        type: 'error',
        duration: 5000,
      });
    },
  });

  const handleGenerateReport = () => {
    generateReportMutation(selectedSpan);
  };

  if (!canGenerateReport) {
    return (
      <Box p={8}>
        <Card.Root p={6}>
          <VStack gap={4} align="stretch">
            <Heading size="lg">Reports</Heading>
            <Text color={secondaryTextColor}>
              You don't have permission to generate reports. Only administrators, tow company owners, and tow company managers can access this feature.
            </Text>
          </VStack>
        </Card.Root>
      </Box>
    );
  }

  return (
    <Box p={8}>
      <Card.Root p={6} bg={bgColor} borderColor={borderColor}>
        <VStack gap={6} align="stretch">
          <HStack justify="space-between" align="center">
            <VStack align="start" gap={1}>
              <Heading size="lg" color={textColor}>
                Generate Report
              </Heading>
              <Text fontSize="sm" color={secondaryTextColor}>
                {isAdmin
                  ? 'Generate a comprehensive system-wide report'
                  : 'Generate a company-specific report for your tow company'}
              </Text>
            </VStack>
            <FileText size={32} color={useColorModeValue('#4a5568', '#e2e8f0')} />
          </HStack>

          <VStack gap={4} align="stretch">
            <Box>
              <SimpleSelect
                label="Report Period"
                options={spanOptions}
                defaultValue={spanOptions[0]}
                onChange={(option: any) => setSelectedSpan(option?.value || 'weekly')}
              />
            </Box>

            <Box p={4} bg={useColorModeValue('#f7fafc', '#2d3748')} borderRadius="md" borderLeft="4px solid" borderColor={useColorModeValue('#3182ce', '#63b3ed')}>
              <HStack gap={3}>
                <Mail size={20} color={useColorModeValue('#3182ce', '#63b3ed')} />
                <VStack align="start" gap={0}>
                  <Text fontSize="sm" fontWeight="semibold" color={textColor}>
                    Report Delivery
                  </Text>
                  <Text fontSize="xs" color={secondaryTextColor}>
                    The report will be automatically sent to your email: <strong>{self?.email}</strong>
                  </Text>
                </VStack>
              </HStack>
            </Box>

            <ButtonComponent
              onClick={handleGenerateReport}
              isLoading={isPending}
              loadingText="Generating Report..."
              leftIcon={isPending ? <Spinner size="sm" /> : <Download size={20} />}
              colorPalette="blue"
              size="lg"
              width="full"
              disabled={isPending}
            >
              {isPending ? 'Generating Report...' : 'Generate & Send Report'}
            </ButtonComponent>

            <Box p={4} bg={useColorModeValue('#fff5e6', '#3d2817')} borderRadius="md" borderLeft="4px solid" borderColor={useColorModeValue('#f6ad55', '#ed8936')}>
              <Text fontSize="sm" color={useColorModeValue('#744210', '#fbd38d')}>
                <strong>Note:</strong> Report generation may take a few moments. Once complete, you'll receive an email with the full report attached. The report includes detailed analytics, statistics, and insights for the selected time period.
              </Text>
            </Box>
          </VStack>
        </VStack>
      </Card.Root>
    </Box>
  );
}

