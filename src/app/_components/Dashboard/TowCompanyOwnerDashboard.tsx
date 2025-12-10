'use client';

import { AlertTriangle, CheckCircle, Clock, DollarSign, TrendingUp, Truck, Users } from 'lucide-react';
import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Box, Button, Grid, HStack, Spacer, Text } from '@chakra-ui/react';
import { ChartCard, DashboardLayout, StatCard } from './DashboardLayout';

import { SubscriptionManagement } from '../Shared/SubscriptionManagement';
import { getCompanySubscription } from '@/app/_services/subscriptions.service';
import { queryTowRequests } from '@/app/_services/tow-requests.service';
import { queryUsers } from '@/app/_services/users.service';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useSelf } from '@/app/_hooks/useSelf';
import { useSubscriptionStatus } from '@/app/_hooks/useSubscriptionStatus';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

export const TowCompanyOwnerDashboard = () => {
  const { self } = useSelf();
  const { 
    isLoading: subscriptionLoading, 
    isPastDue,
  } = useSubscriptionStatus();

  // Theme colors - using actual CSS color values for Chart.js compatibility
  const textColor = useColorModeValue('#4a5568', '#e2e8f0');
  const gridColor = useColorModeValue('#e2e8f0', '#4a5568');
  const legendColor = useColorModeValue('#4a5568', '#a0aec0');
  const primaryTextColor = useColorModeValue('#1a202c', '#f7fafc');
  const secondaryTextColor = useColorModeValue('#718096', '#a0aec0');
  const borderColor = useColorModeValue('#e2e8f0', '#4a5568');
  const hoverBgColor = useColorModeValue('#f7fafc', '#2d3748');


  const router = useRouter();
  // Chart color palettes
  const primaryColors = useColorModeValue(
    ['#3182ce', '#805ad5', '#38a169', '#d69e2e', '#e53e3e', '#319795', '#d53f8c', '#9f7aea', '#ed8936'],
    ['#63b3ed', '#b794f6', '#68d391', '#f6e05e', '#fc8181', '#4fd1c7', '#f687b3', '#c6f6d5', '#fbb6ce']
  );

  // Fetch tow requests for this company
  const { data: towRequestsData, isLoading: towRequestsLoading } = useQuery({
    queryKey: ['tow-company-owner-dashboard'],
    queryFn: () => queryTowRequests({ limit: 1000, page: 1 }),
    staleTime: 5 * 60 * 1000,
  });

  // Fetch employees and managers
  const { data: employeesData, isLoading: employeesLoading } = useQuery({
    queryKey: ['tow-company-employees'],
    queryFn: () => queryUsers({ userType: 'tow-company-employee', limit: 1000, page: 1 }),
    staleTime: 5 * 60 * 1000,
  });

  const { data: managersData, isLoading: managersLoading } = useQuery({
    queryKey: ['tow-company-managers'],
    queryFn: () => queryUsers({ userType: 'tow-company-manager', limit: 1000, page: 1 }),
    staleTime: 5 * 60 * 1000,
  });

  // Get company ID for subscription
  const companyId = useMemo(() => self?.id || self?._id, [self]);

  // Fetch subscription details
  const { data: subscriptionDetails, isLoading: subscriptionDetailsLoading } = useQuery({
    queryKey: ['company-subscription', companyId],
    queryFn: () => getCompanySubscription(companyId!),
    enabled: !!companyId,
    staleTime: 5 * 60 * 1000,
  });

  // Filter tow requests for this company
  const companyTowRequests =
    towRequestsData?.results?.filter((req: any) => req.towCompanyId === self?.id || req.towCompanyId === self?._id) || [];

  // Calculate remaining tow requests in current billing period
  const remainingTowRequests = useMemo(() => {
    if (!subscriptionDetails || subscriptionDetails.status !== 'active') {
      return null;
    }

    const tier = subscriptionDetails.tierId as any;
    const freeTowRequestsLimit = tier?.freeTowRequests || 0;

    // Get billing period
    const periodStart = subscriptionDetails.currentPeriodStart 
      ? new Date(subscriptionDetails.currentPeriodStart)
      : subscriptionDetails.startDate 
      ? new Date(subscriptionDetails.startDate)
      : new Date();
    
    const periodEnd = subscriptionDetails.currentPeriodEnd
      ? new Date(subscriptionDetails.currentPeriodEnd)
      : subscriptionDetails.endDate
      ? new Date(subscriptionDetails.endDate)
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    // Count tow requests in billing period for this company
    const towRequestsInPeriod = (companyTowRequests || []).filter((req: any) => {
      const createdAt = new Date(req.createdAt);
      return createdAt >= periodStart && createdAt <= periodEnd;
    });

    const usedCount = towRequestsInPeriod.length;
    const remaining = Math.max(0, freeTowRequestsLimit - usedCount);

    return {
      remaining,
      used: usedCount,
      limit: freeTowRequestsLimit,
    };
  }, [subscriptionDetails, companyTowRequests]);

  const isLoading = towRequestsLoading || employeesLoading || managersLoading || subscriptionDetailsLoading;

  // Calculate statistics
  const totalRequests = companyTowRequests.length;
  const completedRequests = companyTowRequests.filter((req: any) => req.status === 'COMPLETED').length;
  const inProgressRequests = companyTowRequests.filter((req: any) =>
    ['ASSIGNED', 'ACCEPTED', 'IN_PROGRESS'].includes(req.status)
  ).length;
  const pendingRequests = companyTowRequests.filter((req: any) =>
    ['PENDING_ASSIGNMENT', 'PENDING_PSP_APPROVAL'].includes(req.status)
  ).length;

  // Calculate revenue from completed requests
  const totalRevenue = companyTowRequests
    .filter((req: any) => req.status === 'COMPLETED' && req.charges?.subTotal)
    .reduce((sum: number, req: any) => sum + (req.charges?.subTotal || 0), 0);

  // Calculate average response time from actual data
  const averageResponseTime = useMemo(() => {
    const requestsWithAcceptTime = companyTowRequests.filter(
      (req: any) => req.status === 'ACCEPTED' && req.acceptedAt
    );
    
    if (requestsWithAcceptTime.length === 0) return 'N/A';
    
    const times = requestsWithAcceptTime.map((req: any) => {
      const created = new Date(req.createdAt);
      const accepted = new Date(req.acceptedAt);
      return (accepted.getTime() - created.getTime()) / (1000 * 60); // minutes
    });
    
    const avg = times.reduce((a, b) => a + b, 0) / times.length;
    return `${Math.round(avg)} min`;
  }, [companyTowRequests]);

  // Employee statistics
  const totalEmployees = employeesData?.totalResults || 0;
  const totalManagers = managersData?.totalResults || 0;
  const activeEmployees = employeesData?.results?.filter((emp: any) => !emp.isSuspended).length || 0;

  // Monthly performance - calculated from actual data (last 6 months)
  const monthlyPerformance = useMemo(() => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();
    
    // Get the last 6 months dynamically
    return Array.from({ length: 6 }, (_, index) => {
      const monthIndex = now.getMonth() - (5 - index);
      const year = now.getFullYear();
      
      // Handle year rollover for months in previous year
      let actualMonthIndex = monthIndex;
      let actualYear = year;
      if (monthIndex < 0) {
        actualMonthIndex = monthIndex + 12;
        actualYear = year - 1;
      }
      
      const monthStart = new Date(actualYear, actualMonthIndex, 1);
      const monthEnd = new Date(actualYear, actualMonthIndex + 1, 0);
      
      const monthRequests = companyTowRequests.filter((req: any) => {
        const reqDate = new Date(req.createdAt);
        return reqDate >= monthStart && reqDate <= monthEnd;
      });
      
      return {
        month: monthNames[actualMonthIndex],
        requests: monthRequests.length,
        revenue: monthRequests
          .filter((r: any) => r.status === 'COMPLETED')
          .reduce((sum: number, r: any) => sum + (r.charges?.subTotal || 0), 0)
      };
    });
  }, [companyTowRequests]);

  const performanceChartData = {
    labels: monthlyPerformance.map((item) => item.month),
    datasets: [
      {
        label: 'Requests Completed',
        data: monthlyPerformance.map((item) => item.requests),
        backgroundColor: primaryColors[0],
        borderColor: primaryColors[0],
        borderWidth: 2,
      },
      {
        label: 'Revenue ($)',
        data: monthlyPerformance.map((item) => item.revenue),
        backgroundColor: primaryColors[2],
        borderColor: primaryColors[2],
        borderWidth: 2,
        yAxisID: 'y1',
      },
    ],
  };

  // Request status distribution
  const statusDistribution = companyTowRequests.reduce((acc: any, req: any) => {
    acc[req.status] = (acc[req.status] || 0) + 1;
    return acc;
  }, {});

  const statusChartData = {
    labels: Object.keys(statusDistribution),
    datasets: [
      {
        data: Object.values(statusDistribution),
        backgroundColor: primaryColors,
      },
    ],
  };

  // Completion rate
  const completionRate = totalRequests > 0 ? ((completedRequests / totalRequests) * 100).toFixed(1) : 0;

  return (
    <DashboardLayout title="Tow Company Owner Dashboard" isLoading={isLoading}>
      {/* Subscription Warning Banner for Past Due */}
      {!subscriptionLoading && isPastDue && (
        <Box
          p={4}
          bg="orange.50"
          border="1px solid"
          borderColor="orange.200"
          borderRadius="md"
          mb={6}
        >
          <HStack gap={4} align="center">
            <Box>
              <Text fontSize="lg" fontWeight="bold" color="orange.600" mb={1}>
                Payment Past Due
              </Text>
              <Text fontSize="sm" color="orange.700">
                Your subscription payment is past due. Please update your payment method to avoid service interruption.
              </Text>
            </Box>
            <Spacer />
            <Button
              colorScheme="orange"
              size="sm"
              onClick={() => router.push('/checkout/subscription/required')}
            >
              Update Payment
            </Button>
          </HStack>
        </Box>
      )}

      {/* Key Statistics */}
      <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }} gap={6} mb={8}>
        <StatCard
          title="Total Requests"
          value={totalRequests}
          subtitle={`${completedRequests} completed`}
          icon={<Truck size={20} />}
          color="blue"
          isLoading={isLoading}
        />
        <StatCard
          title="Monthly Revenue"
          value={`$${totalRevenue.toLocaleString()}`}
          subtitle="From completed tows"
          icon={<DollarSign size={20} />}
          color="green"
          isLoading={isLoading}
        />
        <StatCard
          title="Team Size"
          value={totalEmployees + totalManagers}
          subtitle={`${totalEmployees} employees, ${totalManagers} managers`}
          icon={<Users size={20} />}
          color="purple"
          isLoading={isLoading}
        />
        <StatCard
          title="Completion Rate"
          value={`${completionRate}%`}
          subtitle="Success rate"
          icon={<CheckCircle size={20} />}
          color="green"
          isLoading={isLoading}
        />
      </Grid>

      {/* Secondary Statistics */}
      <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }} gap={6} mb={8}>
        {remainingTowRequests !== null ? (
          <StatCard
            title="Remaining Tow Requests"
            value={remainingTowRequests.remaining}
            subtitle={`${remainingTowRequests.used} of ${remainingTowRequests.limit} used`}
            icon={<Truck size={20} />}
            color={remainingTowRequests.remaining > 0 ? "green" : "red"}
            isLoading={isLoading}
          />
        ) : (
          <StatCard
            title="Remaining Tow Requests"
            value="N/A"
            subtitle="No active subscription"
            icon={<Truck size={20} />}
            color="gray"
            isLoading={isLoading}
          />
        )}
        <StatCard
          title="In Progress"
          value={inProgressRequests}
          subtitle="Currently active"
          icon={<Clock size={20} />}
          color="yellow"
          isLoading={isLoading}
        />
        <StatCard
          title="Pending"
          value={pendingRequests}
          subtitle="Awaiting assignment"
          icon={<AlertTriangle size={20} />}
          color="orange"
          isLoading={isLoading}
        />
        <StatCard
          title="Avg Response Time"
          value={averageResponseTime}
          subtitle="Time to accept"
          icon={<TrendingUp size={20} />}
          color="blue"
          isLoading={isLoading}
        />
      </Grid>

      {/* Subscription Management */}
      <Box mb={8}>
        <SubscriptionManagement />
      </Box>

      {/* Charts Row */}
      <Grid templateColumns={{ base: '1fr', lg: 'repeat(2, 1fr)' }} gap={6} mb={8}>
        <ChartCard title="Monthly Performance" isLoading={isLoading}>
          <Box h="300px" display="flex" alignItems="center" justifyContent="center">
            <Bar
              data={performanceChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                color: legendColor,
                plugins: {
                  legend: {
                    labels: {
                      color: legendColor,
                    },
                  },
                  tooltip: {
                    callbacks: {
                      label: (context) => {
                        const label = context.dataset.label || '';
                        const value = context.parsed.y;
                        return `${label}: ${value}`;
                      },
                    },
                  },
                },
                scales: {
                  y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    ticks: {
                      color: legendColor,
                    },
                    grid: {
                      color: gridColor,
                    },
                  },
                  y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    ticks: {
                      color: legendColor,
                    },
                    grid: {
                      drawOnChartArea: false,
                    },
                  },
                  x: {
                    ticks: {
                      color: legendColor,
                    },
                    grid: {
                      color: gridColor,
                    },
                  },
                },
              }}
            />
          </Box>
        </ChartCard>

        <ChartCard title="Request Status Distribution" isLoading={isLoading}>
          <Box h="300px" display="flex" alignItems="center" justifyContent="center">
            <Doughnut
              data={statusChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                color: legendColor,
                plugins: {
                  legend: {
                    position: 'bottom',
                    labels: {
                      usePointStyle: true,
                      padding: 20,
                      color: legendColor,
                    },
                  },
                },
              }}
            />
          </Box>
        </ChartCard>
      </Grid>

      {/* Recent Activity */}
      <Grid templateColumns={{ base: '1fr', lg: 'repeat(2, 1fr)' }} gap={6} mb={8}>
        <ChartCard title="Recent Requests" isLoading={isLoading}>
          <Box>
            {companyTowRequests.slice(0, 5).map((req: any, index: number) => (
              <Box key={index} p={3} borderBottom="1px solid" borderColor={borderColor} _last={{ borderBottom: 'none' }}>
                <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                  {req.requesterName}
                </Text>
                <Text fontSize="xs" color={secondaryTextColor}>
                  {req.status} • {new Date(req.createdAt).toLocaleDateString()}
                </Text>
                <Text fontSize="xs" color={secondaryTextColor}>
                  {req.licensePlates?.[0]?.plateText || 'N/A'} • ${req.charges?.subTotal || 0}
                </Text>
              </Box>
            ))}
          </Box>
        </ChartCard>

        <ChartCard title="Team Performance" isLoading={isLoading}>
          <Box>
            {employeesData?.results?.slice(0, 5).map((employee: any, index: number) => (
              <Box key={index} p={3} borderBottom="1px solid" borderColor={borderColor} _last={{ borderBottom: 'none' }}>
                <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                  {employee.fullName}
                </Text>
                <Text fontSize="xs" color={secondaryTextColor}>
                  {employee.userType} • {employee.isSuspended ? 'Suspended' : 'Active'}
                </Text>
                <Text fontSize="xs" color={secondaryTextColor}>
                  Last active: {new Date(employee.updatedAt).toLocaleDateString()}
                </Text>
              </Box>
            ))}
          </Box>
        </ChartCard>
      </Grid>

      {/* Quick Actions */}
      <Grid templateColumns={{ base: '1fr', lg: 'repeat(3, 1fr)' }} gap={6}>
        <ChartCard title="Request Management" isLoading={isLoading}>
          <Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor={borderColor} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/tow-company/requests')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                View All Requests
              </Text>
            </Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor={borderColor} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/tow-company/requests/assign')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Assign New Request
              </Text>
            </Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor={borderColor} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/tow-company/requests')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Update Request Status
              </Text>
            </Box>
            <Box 
              p={3} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/tow-company/requests?status=COMPLETED')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                View Completed Requests
              </Text>
            </Box>
          </Box>
        </ChartCard>

        <ChartCard title="Team Management" isLoading={isLoading}>
          <Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor={borderColor} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/tow-company/team/add')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Add New Employee
              </Text>
            </Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor={borderColor} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/tow-company/team')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Manage Team Members
              </Text>
            </Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor={borderColor} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/tow-company/reports/performance')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                View Performance Reports
              </Text>
            </Box>
            <Box 
              p={3} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/tow-company/schedule')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Schedule Management
              </Text>
            </Box>
          </Box>
        </ChartCard>

        <ChartCard title="Financial & Reports" isLoading={isLoading}>
          <Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor={borderColor} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/tow-company/reports/revenue')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Revenue Report
              </Text>
            </Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor={borderColor} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/tow-company/invoices')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Invoice Management
              </Text>
            </Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor={borderColor} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/reports')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Generate Report
              </Text>
            </Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor={borderColor} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/tow-company/export')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Export Data
              </Text>
            </Box>
            <Box 
              p={3} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/support')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Contact Support
              </Text>
            </Box>
          </Box>
        </ChartCard>
      </Grid>
    </DashboardLayout>
  );
};
