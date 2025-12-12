'use client';

import { AlertTriangle, Calendar, CheckCircle, Clock, DollarSign, FileText, MapPin, Plus, Truck } from 'lucide-react';
import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Box, Grid, Text } from '@chakra-ui/react';
import { ChartCard, DashboardLayout, StatCard } from './DashboardLayout';

import { queryTowRequests } from '@/app/_services/tow-requests.service';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useSelf } from '@/app/_hooks/useSelf';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

export const TowRequesterDashboard = () => {
  const router = useRouter();
  const { self } = useSelf();

  // Theme colors - using actual CSS color values for Chart.js compatibility
  const primaryTextColor = useColorModeValue('#1a202c', '#f7fafc');
  const secondaryTextColor = useColorModeValue('#718096', '#a0aec0');
  const borderColor = useColorModeValue('#e2e8f0', '#4a5568');
  const hoverBgColor = useColorModeValue('#f7fafc', '#2d3748');

  // Fetch user's tow requests (filtered by requestCreatedBy)
  const { data: towRequestsData, isLoading: towRequestsLoading } = useQuery({
    queryKey: ['tow-requester-dashboard-tow-requests', self?.id],
    queryFn: () => queryTowRequests({ limit: 1000, page: 1 }),
    staleTime: 5 * 60 * 1000,
    enabled: !!self?.id,
  });

  // Filter tow requests created by this user
  const myTowRequests = useMemo(() => {
    if (!towRequestsData?.results || !self?.id) {
      return [];
    }
    return towRequestsData.results.filter(
      (req: any) =>
        req.requestCreatedBy === self.id ||
        req.requestCreatedBy === self._id ||
        req.requestCreatedBy?.toString() === self.id?.toString() ||
        req.requestCreatedBy?.toString() === self._id?.toString()
    );
  }, [towRequestsData, self]);

  const isLoading = towRequestsLoading;

  // Calculate statistics
  const totalRequests = myTowRequests.length;
  const pendingRequests = myTowRequests.filter((req: any) =>
    ['PENDING_ASSIGNMENT', 'PENDING_PSP_APPROVAL', 'ASSIGNED'].includes(req.status)
  ).length;
  const inProgressRequests = myTowRequests.filter((req: any) =>
    ['ACCEPTED', 'IN_PROGRESS'].includes(req.status)
  ).length;
  const completedRequests = myTowRequests.filter((req: any) => req.status === 'COMPLETED').length;
  const cancelledRequests = myTowRequests.filter((req: any) => req.status === 'CANCELLED').length;

  // Calculate total spending
  const totalSpent = myTowRequests
    .filter((req: any) => req.status === 'COMPLETED' && req.charges?.subTotal)
    .reduce((sum: number, req: any) => sum + (req.charges?.subTotal || 0), 0);

  // Calculate average cost per completed request
  const averageCost = completedRequests > 0 ? totalSpent / completedRequests : 0;

  // Monthly request trend (last 6 months)
  const monthlyRequests = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const now = new Date();
    
    return months.map((month, index) => {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - (5 - index) + 1, 0);
      
      const monthRequests = myTowRequests.filter((req: any) => {
        const reqDate = new Date(req.createdAt);
        return reqDate >= monthStart && reqDate <= monthEnd;
      });
      
      return {
        month,
        requests: monthRequests.length,
        completed: monthRequests.filter((r: any) => r.status === 'COMPLETED').length,
      };
    });
  }, [myTowRequests]);

  // Chart color palettes
  const primaryColors = useColorModeValue(
    ['#3182ce', '#805ad5', '#38a169', '#d69e2e', '#e53e3e', '#319795', '#d53f8c', '#9f7aea', '#ed8936'],
    ['#63b3ed', '#b794f6', '#68d391', '#f6e05e', '#fc8181', '#4fd1c7', '#f687b3', '#c6f6d5', '#fbb6ce']
  );

  const monthlyChartData = {
    labels: monthlyRequests.map(item => item.month),
    datasets: [
      {
        label: 'Total Requests',
        data: monthlyRequests.map(item => item.requests),
        backgroundColor: primaryColors[0],
        borderColor: primaryColors[0],
        borderWidth: 2,
      },
      {
        label: 'Completed',
        data: monthlyRequests.map(item => item.completed),
        backgroundColor: primaryColors[2],
        borderColor: primaryColors[2],
        borderWidth: 2,
      },
    ],
  };

  // Request status distribution
  const statusDistribution = {
    'PENDING': pendingRequests,
    'IN_PROGRESS': inProgressRequests,
    'COMPLETED': completedRequests,
    'CANCELLED': cancelledRequests,
  };

  const statusChartData = {
    labels: Object.keys(statusDistribution),
    datasets: [
      {
        data: Object.values(statusDistribution),
        backgroundColor: [primaryColors[4], primaryColors[3], primaryColors[2], primaryColors[5]],
      },
    ],
  };

  // Recent active requests
  const activeRequests = myTowRequests
    .filter((req: any) => ['PENDING_ASSIGNMENT', 'PENDING_PSP_APPROVAL', 'ASSIGNED', 'ACCEPTED', 'IN_PROGRESS'].includes(req.status))
    .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  // Recent completed requests
  const recentCompleted = myTowRequests
    .filter((req: any) => req.status === 'COMPLETED')
    .sort((a: any, b: any) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime())
    .slice(0, 5);

  return (
    <DashboardLayout title="My Tow Request Dashboard" isLoading={isLoading}>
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
          title="Pending Requests"
          value={pendingRequests}
          subtitle="Awaiting assignment"
          icon={<Clock size={20} />}
          color="yellow"
          isLoading={isLoading}
        />
        <StatCard
          title="In Progress"
          value={inProgressRequests}
          subtitle="Currently being processed"
          icon={<AlertTriangle size={20} />}
          color="orange"
          isLoading={isLoading}
        />
        <StatCard
          title="Total Spent"
          value={`$${totalSpent.toLocaleString()}`}
          subtitle={`Avg: $${averageCost.toFixed(2)}`}
          icon={<DollarSign size={20} />}
          color="green"
          isLoading={isLoading}
        />
      </Grid>

      {/* Secondary Statistics */}
      <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }} gap={6} mb={8}>
        <StatCard
          title="Completed"
          value={completedRequests}
          subtitle="Successfully completed"
          icon={<CheckCircle size={20} />}
          color="green"
          isLoading={isLoading}
        />
        <StatCard
          title="Cancelled"
          value={cancelledRequests}
          subtitle="Cancelled requests"
          icon={<FileText size={20} />}
          color="red"
          isLoading={isLoading}
        />
        <StatCard
          title="Success Rate"
          value={totalRequests > 0 ? `${((completedRequests / totalRequests) * 100).toFixed(1)}%` : '0%'}
          subtitle="Completion rate"
          icon={<CheckCircle size={20} />}
          color="purple"
          isLoading={isLoading}
        />
        <StatCard
          title="This Month"
          value={monthlyRequests[monthlyRequests.length - 1]?.requests || 0}
          subtitle="Requests this month"
          icon={<Calendar size={20} />}
          color="blue"
          isLoading={isLoading}
        />
      </Grid>

      {/* Charts Row */}
      <Grid templateColumns={{ base: '1fr', lg: 'repeat(2, 1fr)' }} gap={6} mb={8}>
        <ChartCard title="Monthly Request Trend" isLoading={isLoading}>
          <Box h="300px" display="flex" alignItems="center" justifyContent="center">
            <Bar
              data={monthlyChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                color: secondaryTextColor,
                plugins: {
                  legend: {
                    labels: {
                      color: secondaryTextColor,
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
                    beginAtZero: true,
                    ticks: {
                      color: secondaryTextColor,
                      stepSize: 1,
                    },
                    grid: {
                      color: borderColor,
                    },
                  },
                  x: {
                    ticks: {
                      color: secondaryTextColor,
                    },
                    grid: {
                      color: borderColor,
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
                color: secondaryTextColor,
                plugins: {
                  legend: {
                    position: 'bottom',
                    labels: {
                      usePointStyle: true,
                      padding: 20,
                      color: secondaryTextColor,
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
                <Box
                  key={index}
                  p={3}
                  borderBottom="1px solid"
                  borderColor={borderColor}
                  _last={{ borderBottom: 'none' }}
                  cursor="pointer"
                  _hover={{ bg: hoverBgColor }}
                  onClick={() => router.push(`/tow-request/${req.id || req._id}`)}
                >
                  <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                    {req.licensePlates?.[0]?.plateText || 'N/A'}
                  </Text>
                  <Text fontSize="xs" color={secondaryTextColor}>
                    {req.status} • {new Date(req.createdAt).toLocaleDateString()}
                  </Text>
                  <Text fontSize="xs" color={secondaryTextColor}>
                    {req.location?.address || 'Location not specified'}
                  </Text>
                  {req.charges?.subTotal && (
                    <Text fontSize="xs" color={secondaryTextColor}>
                      Cost: ${req.charges.subTotal}
                    </Text>
                  )}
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
            {recentCompleted.length > 0 ? (
              recentCompleted.map((req: any, index: number) => (
                <Box
                  key={index}
                  p={3}
                  borderBottom="1px solid"
                  borderColor={borderColor}
                  _last={{ borderBottom: 'none' }}
                  cursor="pointer"
                  _hover={{ bg: hoverBgColor }}
                  onClick={() => router.push(`/tow-request/${req.id || req._id}`)}
                >
                  <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                    {req.licensePlates?.[0]?.plateText || 'N/A'}
                  </Text>
                  <Text fontSize="xs" color={secondaryTextColor}>
                    Completed • {new Date(req.updatedAt || req.createdAt).toLocaleDateString()}
                  </Text>
                  <Text fontSize="xs" color={secondaryTextColor}>
                    {req.location?.address || 'Location not specified'}
                  </Text>
                  {req.charges?.subTotal && (
                    <Text fontSize="xs" color={secondaryTextColor} fontWeight="medium">
                      Cost: ${req.charges.subTotal}
                    </Text>
                  )}
                </Box>
              ))
            ) : (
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
              onClick={() => router.push('/tow-request/new')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor} display="flex" alignItems="center" gap={2}>
                <Plus size={16} />
                Create New Request
              </Text>
            </Box>
            <Box
              p={3}
              borderBottom="1px solid"
              borderColor={borderColor}
              cursor="pointer"
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/tow-request')}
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
              onClick={() => router.push('/tow-request?status=PENDING_ASSIGNMENT')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Pending Requests
              </Text>
            </Box>
            <Box
              p={3}
              cursor="pointer"
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/tow-request?status=COMPLETED')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Completed Requests
              </Text>
            </Box>
          </Box>
        </ChartCard>

        <ChartCard title="Tracking & Information" isLoading={isLoading}>
          <Box>
            <Box
              p={3}
              borderBottom="1px solid"
              borderColor={borderColor}
              cursor="pointer"
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/tow-request?status=IN_PROGRESS')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor} display="flex" alignItems="center" gap={2}>
                <MapPin size={16} />
                Track Active Requests
              </Text>
            </Box>
            <Box
              p={3}
              borderBottom="1px solid"
              borderColor={borderColor}
              cursor="pointer"
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/tow-request?status=ASSIGNED')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Assigned Requests
              </Text>
            </Box>
            <Box
              p={3}
              borderBottom="1px solid"
              borderColor={borderColor}
              cursor="pointer"
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/tow-request?status=ACCEPTED')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Accepted Requests
              </Text>
            </Box>
            <Box
              p={3}
              cursor="pointer"
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/tow-request?status=CANCELLED')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Cancelled Requests
              </Text>
            </Box>
          </Box>
        </ChartCard>

        <ChartCard title="Account & Support" isLoading={isLoading}>
          <Box>
            <Box
              p={3}
              borderBottom="1px solid"
              borderColor={borderColor}
              cursor="pointer"
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/profile')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Update Profile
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
              borderBottom="1px solid"
              borderColor={borderColor}
              cursor="pointer"
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/tow-request')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Request History
              </Text>
            </Box>
            <Box
              p={3}
              cursor="pointer"
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/notifications')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                View Notifications
              </Text>
            </Box>
          </Box>
        </ChartCard>
      </Grid>
    </DashboardLayout>
  );
};

