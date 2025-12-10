'use client';

import { AlertTriangle, CheckCircle, Clock, DollarSign, MapPin, TrendingUp, Truck, Users } from 'lucide-react';
import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Box, Grid, Text } from '@chakra-ui/react';
import { ChartCard, DashboardLayout, StatCard } from './DashboardLayout';

import { getCompanySubscription } from '@/app/_services/subscriptions.service';
import { queryTowRequests } from '@/app/_services/tow-requests.service';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useSelf } from '@/app/_hooks/useSelf';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

export const TowCompanyEmployeeDashboard = () => {
  const router = useRouter();
  const { self } = useSelf();

  // Theme colors - using actual CSS color values for Chart.js compatibility
  const textColor = useColorModeValue('#4a5568', '#e2e8f0');
  const gridColor = useColorModeValue('#e2e8f0', '#4a5568');
  const legendColor = useColorModeValue('#4a5568', '#a0aec0');
  const primaryTextColor = useColorModeValue('#1a202c', '#f7fafc');
  const secondaryTextColor = useColorModeValue('#718096', '#a0aec0');
  const borderColor = useColorModeValue('#e2e8f0', '#4a5568');
  const hoverBgColor = useColorModeValue('#f7fafc', '#2d3748');
  
  // Chart color palettes
  const primaryColors = useColorModeValue(
    ['#3182ce', '#805ad5', '#38a169', '#d69e2e', '#e53e3e', '#319795', '#d53f8c', '#9f7aea', '#ed8936'],
    ['#63b3ed', '#b794f6', '#68d391', '#f6e05e', '#fc8181', '#4fd1c7', '#f687b3', '#c6f6d5', '#fbb6ce']
  );

  // Fetch tow requests assigned to this employee
  const { data: towRequestsData, isLoading: towRequestsLoading } = useQuery({
    queryKey: ['tow-company-employee-dashboard'],
    queryFn: () => queryTowRequests({  limit: 1000, page: 1 }),
    staleTime: 5 * 60 * 1000,
    enabled: !!self?.id,
  });

  // Get company ID for subscription
  const companyId = self?.towCompanyId || self?.towCompanyId ;

  // Fetch subscription details
  const { data: subscriptionDetails, isLoading: subscriptionDetailsLoading } = useQuery({
    queryKey: ['company-subscription', companyId],
    queryFn: () => getCompanySubscription(companyId!),
    enabled: !!companyId,
    staleTime: 5 * 60 * 1000,
  });

  // Filter tow requests for this company
  const companyTowRequests = useMemo(() => {
    if (!towRequestsData?.results) {
      return [];
    }
    return towRequestsData.results.filter((req: any) => 
      req.towCompanyId === companyId || 
      req.towCompanyId === self?.towCompanyId 
    );
  }, [towRequestsData, companyId, self]);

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

  const isLoading = towRequestsLoading || subscriptionDetailsLoading;

  // Calculate statistics
  const totalAssigned = towRequestsData?.totalResults || 0;
  const completedRequests = towRequestsData?.results?.filter((req: any) => req.status === 'COMPLETED').length || 0;
  const inProgressRequests = towRequestsData?.results?.filter((req: any) => 
    ['ASSIGNED', 'ACCEPTED', 'IN_PROGRESS'].includes(req.status)
  ).length || 0;
  const pendingRequests = towRequestsData?.results?.filter((req: any) => 
    ['PENDING_ASSIGNMENT', 'PENDING_PSP_APPROVAL'].includes(req.status)
  ).length || 0;

  // Calculate earnings from completed requests
  const totalEarnings = towRequestsData?.results
    ?.filter((req: any) => req.status === 'COMPLETED' && req.charges?.subTotal)
    .reduce((sum: number, req: any) => sum + (req.charges?.subTotal || 0), 0) || 0;

  // Calculate completion rate
  const completionRate = totalAssigned > 0 ? ((completedRequests / totalAssigned) * 100).toFixed(1) : 0;

  // Calculate average response time from actual data
  const averageResponseTime = useMemo(() => {
    const employeeRequests = towRequestsData?.results?.filter(
      (req: any) => (req.assignedTo === self?.id || req.assignedTo === self?._id) && req.acceptedAt
    ) || [];
    
    if (employeeRequests.length === 0) return 'N/A';
    
    const times = employeeRequests.map((req: any) => {
      const created = new Date(req.createdAt);
      const accepted = new Date(req.acceptedAt);
      return (accepted.getTime() - created.getTime()) / (1000 * 60); // minutes
    });
    
    const avg = times.reduce((a, b) => a + b, 0) / times.length;
    return `${Math.round(avg)} min`;
  }, [towRequestsData, self]);

  // Weekly performance - calculated from actual data
  const weeklyPerformance = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay() + 1); // Monday
    
    return days.map((day, index) => {
      const dayStart = new Date(startOfWeek);
      dayStart.setDate(startOfWeek.getDate() + index);
      dayStart.setHours(0, 0, 0, 0);
      
      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayStart.getDate() + 1);
      
      const dayRequests = towRequestsData?.results?.filter((req: any) => {
        const reqDate = new Date(req.createdAt);
        return reqDate >= dayStart && reqDate < dayEnd && 
               (req.assignedTo === self?.id || req.assignedTo === self?._id) &&
               req.status === 'COMPLETED';
      }) || [];
      
      return {
        day,
        requests: dayRequests.length,
        earnings: dayRequests.reduce((sum: number, r: any) => sum + (r.charges?.subTotal || 0), 0)
      };
    });
  }, [towRequestsData, self]);

  const performanceChartData = {
    labels: weeklyPerformance.map(item => item.day),
    datasets: [
      {
        label: 'Requests Completed',
        data: weeklyPerformance.map(item => item.requests),
        backgroundColor: primaryColors[0],
        borderColor: primaryColors[0],
        borderWidth: 2,
      },
      {
        label: 'Earnings ($)',
        data: weeklyPerformance.map(item => item.earnings),
        backgroundColor: primaryColors[2],
        borderColor: primaryColors[2],
        borderWidth: 2,
        yAxisID: 'y1',
      },
    ],
  };

  // Request status distribution
  const statusDistribution = towRequestsData?.results?.reduce((acc: any, req: any) => {
    acc[req.status] = (acc[req.status] || 0) + 1;
    return acc;
  }, {}) || {};

  const statusChartData = {
    labels: Object.keys(statusDistribution),
    datasets: [
      {
        data: Object.values(statusDistribution),
        backgroundColor: primaryColors,
      },
    ],
  };

  // Current active requests
  const activeRequests = towRequestsData?.results?.filter((req: any) => 
    ['ASSIGNED', 'ACCEPTED', 'IN_PROGRESS'].includes(req.status)
  ) || [];

  return (
    <DashboardLayout title="My Tow Dashboard" isLoading={isLoading}>
      {/* Key Statistics */}
      <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }} gap={6} mb={8}>
        <StatCard
          title="Assigned Requests"
          value={totalAssigned}
          subtitle={`${completedRequests} completed`}
          icon={<Truck size={20} />}
          color="blue"
          isLoading={isLoading}
        />
        <StatCard
          title="Total Earnings"
          value={`$${totalEarnings.toLocaleString()}`}
          subtitle="From completed tows"
          icon={<DollarSign size={20} />}
          color="green"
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
        <StatCard
          title="Active Requests"
          value={inProgressRequests}
          subtitle="Currently working"
          icon={<Clock size={20} />}
          color="yellow"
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
          title="Pending"
          value={pendingRequests}
          subtitle="Awaiting action"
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
        <StatCard
          title="This Week"
          value={weeklyPerformance.reduce((sum, day) => sum + day.requests, 0)}
          subtitle="Requests completed"
          icon={<Users size={20} />}
          color="purple"
          isLoading={isLoading}
        />
      </Grid>

      {/* Charts Row */}
      <Grid templateColumns={{ base: '1fr', lg: 'repeat(2, 1fr)' }} gap={6} mb={8}>
        <ChartCard title="Weekly Performance" isLoading={isLoading}>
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

      {/* Current Activity */}
      <Grid templateColumns={{ base: '1fr', lg: 'repeat(2, 1fr)' }} gap={6} mb={8}>
        <ChartCard title="Active Requests" isLoading={isLoading}>
          <Box>
            {activeRequests.length > 0 ? (
              activeRequests.map((req: any, index: number) => (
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
                  <Text fontSize="xs" color={secondaryTextColor}>
                    Location: {req.location?.address || 'N/A'}
                  </Text>
                </Box>
              ))
            ) : (
              <Text color={secondaryTextColor} textAlign="center" py={4}>
                No active requests
              </Text>
            )}
          </Box>
        </ChartCard>

        <ChartCard title="Recent Completions" isLoading={isLoading}>
          <Box>
            {towRequestsData?.results
              ?.filter((req: any) => req.status === 'COMPLETED')
              .slice(0, 5)
              .map((req: any, index: number) => (
                <Box key={index} p={3} borderBottom="1px solid" borderColor={borderColor} _last={{ borderBottom: 'none' }}>
                  <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                    {req.requesterName}
                  </Text>
                  <Text fontSize="xs" color={secondaryTextColor}>
                    Completed • {new Date(req.updatedAt).toLocaleDateString()}
                  </Text>
                  <Text fontSize="xs" color={secondaryTextColor}>
                    {req.licensePlates?.[0]?.plateText || 'N/A'} • ${req.charges?.subTotal || 0}
                  </Text>
                </Box>
              )) || (
              <Text color={secondaryTextColor} textAlign="center" py={4}>
                No completed requests yet
              </Text>
            )}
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
              onClick={() => router.push('/employee/requests')}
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
              onClick={() => router.push('/employee/requests/accept')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Accept New Request
              </Text>
            </Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor={borderColor} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/employee/requests')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Update Request Status
              </Text>
            </Box>
            <Box 
              p={3} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/employee/requests?action=complete')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Mark as Complete
              </Text>
            </Box>
          </Box>
        </ChartCard>

        <ChartCard title="Navigation & Tools" isLoading={isLoading}>
          <Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor={borderColor} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/employee/map')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                View Map
              </Text>
            </Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor={borderColor} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/employee/map/directions')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Get Directions
              </Text>
            </Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor={borderColor} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/employee/requests?action=contact')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Contact Customer
              </Text>
            </Box>
            <Box 
              p={3} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/employee/emergency')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Emergency Contact
              </Text>
            </Box>
          </Box>
        </ChartCard>

        <ChartCard title="Reports & Support" isLoading={isLoading}>
          <Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor={borderColor} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/employee/reports/earnings')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                View Earnings
              </Text>
            </Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor={borderColor} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/employee/reports/performance')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Performance Report
              </Text>
            </Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor={borderColor} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/support')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Contact Support
              </Text>
            </Box>
            <Box 
              p={3} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/employee/profile')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Update Profile
              </Text>
            </Box>
          </Box>
        </ChartCard>
      </Grid>
    </DashboardLayout>
  );
};
