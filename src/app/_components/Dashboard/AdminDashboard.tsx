'use client';

import { AlertTriangle, Building2, Car, CheckCircle, Clock, DollarSign, Users, XCircle } from 'lucide-react';
import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Box, Grid, Heading, Text } from '@chakra-ui/react';
import { ChartCard, DashboardLayout, StatCard } from './DashboardLayout';
import { getBookParkingStatusCounts, queryBookings } from '@/app/_services/book-parking.service';
import { getSystemAlerts, getSystemHealth } from '@/app/_services/admin.service';
import { getTowRequestStatusCounts, queryTowRequests } from '@/app/_services/tow-requests.service';

import { getCompleteDashboard } from '@/app/_services/licenseProcessing.service';
import { getSubscriptionStats } from '@/app/_services/admin-subscriptions.service';
import { queryUsers } from '@/app/_services/users.service';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

// Function to format user types to human-readable format
const formatUserType = (userType: string): string => {
  const userTypeMap: { [key: string]: string } = {
    'admin': 'Admin',
    'apartment-complex-owner': 'Apartment Complex Owner',
    'tow-company-owner': 'Tow Company Owner',
    'tow-company-employee': 'Tow Company Employee',
    'apartment-complex-employee': 'Apartment Complex Employee',
    'tow-company-manager': 'Tow Company Manager',
    'apartment-complex-manager': 'Apartment Complex Manager',
    'renter': 'Renter',
    'parking-spaces-provider-owner': 'Parking Spaces Provider Owner',
    'parking-spaces-provider-manager': 'Parking Spaces Provider Manager',
    'parking-spaces-provider-employee': 'Parking Spaces Provider Employee',
  };
  
  return userTypeMap[userType] || userType.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
};

export const AdminDashboard = () => {
  const router = useRouter();
  
  // Theme colors - using actual CSS color values for Chart.js compatibility
  const textColor = useColorModeValue('#4a5568', '#e2e8f0');
  const gridColor = useColorModeValue('#e2e8f0', '#4a5568');
  const legendColor = useColorModeValue('#4a5568', '#a0aec0');
  const labelColor = useColorModeValue('#000000', '#ffffff');
  const primaryTextColor = useColorModeValue('#1a202c', '#f7fafc');
  const secondaryTextColor = useColorModeValue('#718096', '#a0aec0');
  const borderColor = useColorModeValue('#e2e8f0', '#4a5568');
  const hoverBgColor = useColorModeValue('#f7fafc', '#2d3748');
  
  // Chart color palettes - improved for better contrast and visibility
  const primaryColors = useColorModeValue(
    ['#3182ce', '#805ad5', '#38a169', '#d69e2e', '#e53e3e', '#319795', '#d53f8c', '#9f7aea', '#ed8936', '#2d3748', '#4a5568'],
    ['#63b3ed', '#b794f6', '#68d391', '#f6e05e', '#fc8181', '#4fd1c7', '#f687b3', '#c6f6d5', '#fbb6ce', '#a0aec0', '#718096']
  );
  
  const secondaryColors = useColorModeValue(
    ['#3182ce', '#805ad5', '#38a169'],
    ['#63b3ed', '#d53f8c', '#48bb78']
  );
  
  // Fetch dashboard data
  const { data: licenseData, isLoading: licenseLoading } = useQuery({
    queryKey: ['admin-dashboard-license'],
    queryFn: getCompleteDashboard,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ['admin-dashboard-users'],
    queryFn: () => queryUsers({ userType: 'ALL', limit: 1000, page: 1 }),
    staleTime: 5 * 60 * 1000,
  });

  const { data: towRequestsData, isLoading: towRequestsLoading } = useQuery({
    queryKey: ['admin-dashboard-tow-requests'],
    queryFn: () => queryTowRequests({ limit: 1000, page: 1 }),
    staleTime: 5 * 60 * 1000,
  });

  const { data: bookingsData, isLoading: bookingsLoading } = useQuery({
    queryKey: ['admin-dashboard-bookings'],
    queryFn: () => queryBookings({ limit: 1000, page: 1 }),
    staleTime: 5 * 60 * 1000,
  });

  // Fetch optimized status counts
  const { data: towRequestCounts, isLoading: towRequestCountsLoading } = useQuery({
    queryKey: ['admin-dashboard-tow-request-counts'],
    queryFn: getTowRequestStatusCounts,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  const { data: bookingCounts, isLoading: bookingCountsLoading } = useQuery({
    queryKey: ['admin-dashboard-booking-counts'],
    queryFn: getBookParkingStatusCounts,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  const { data: subscriptionStats, isLoading: subscriptionStatsLoading } = useQuery({
    queryKey: ['admin-dashboard-subscription-stats'],
    queryFn: getSubscriptionStats,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const { data: systemHealth, isLoading: systemHealthLoading } = useQuery({
    queryKey: ['admin-dashboard-system-health'],
    queryFn: getSystemHealth,
    staleTime: 1 * 60 * 1000, // 1 minute - more frequent for system health
    refetchInterval: 2 * 60 * 1000, // Refetch every 2 minutes
  });

  const { data: systemAlerts, isLoading: systemAlertsLoading } = useQuery({
    queryKey: ['admin-dashboard-system-alerts'],
    queryFn: getSystemAlerts,
    staleTime: 1 * 60 * 1000, // 1 minute
    refetchInterval: 2 * 60 * 1000, // Refetch every 2 minutes
  });

  const isLoading = licenseLoading || usersLoading || towRequestsLoading || bookingsLoading || towRequestCountsLoading || bookingCountsLoading || subscriptionStatsLoading || systemHealthLoading || systemAlertsLoading;

  // Calculate statistics using optimized counts when available
  const totalUsers = usersData?.totalResults || 0;
  const totalTowRequests = towRequestCounts?.total || towRequestsData?.totalResults || 0;
  const totalBookings = bookingCounts?.total || bookingsData?.totalResults || 0;
  const completedTowRequests = towRequestCounts?.COMPLETED || towRequestsData?.results?.filter(req => req.status === 'COMPLETED').length || 0;
  const ongoingBookings = bookingCounts?.ONGOING || bookingsData?.results?.filter(booking => booking.status === 'ONGOING').length || 0;

  // User type distribution
  const userTypeDistribution = usersData?.results?.reduce((acc: any, user: any) => {
    acc[user.userType] = (acc[user.userType] || 0) + 1;
    return acc;
  }, {}) || {};

  // Tow request status distribution - use optimized counts when available
  const towRequestStatusDistribution = towRequestCounts ? {
    PENDING_ASSIGNMENT: towRequestCounts.PENDING_ASSIGNMENT,
    PENDING_PSP_APPROVAL: towRequestCounts.PENDING_PSP_APPROVAL,
    ASSIGNED: towRequestCounts.ASSIGNED,
    ACCEPTED: towRequestCounts.ACCEPTED,
    IN_PROGRESS: towRequestCounts.IN_PROGRESS,
    COMPLETED: towRequestCounts.COMPLETED,
    CANCELLED: towRequestCounts.CANCELLED,
  } : towRequestsData?.results?.reduce((acc: any, req: any) => {
    acc[req.status] = (acc[req.status] || 0) + 1;
    return acc;
  }, {}) || {};
  const userTypeChartData = {
    labels: Object.keys(userTypeDistribution).map(formatUserType),
    datasets: [
      {
        label: 'Users',
        data: Object.values(userTypeDistribution),
        backgroundColor: primaryColors,
      },
    ],
  };

  // Function to format tow request status to human-readable format
  const formatTowRequestStatus = (status: string): string => {
    const statusMap: { [key: string]: string } = {
      'PENDING_ASSIGNMENT': 'Pending Assignment',
      'PENDING_PSP_APPROVAL': 'Pending PSP Approval',
      'ASSIGNED': 'Assigned',
      'ACCEPTED': 'Accepted',
      'IN_PROGRESS': 'In Progress',
      'COMPLETED': 'Completed',
      'CANCELLED': 'Cancelled',
    };
    
    return statusMap[status] || status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const towRequestChartData = {
    labels: Object.keys(towRequestStatusDistribution).map(formatTowRequestStatus),
    datasets: [
      {
        label: 'Tow Requests',
        data: Object.values(towRequestStatusDistribution),
        backgroundColor: [
          '#f6ad55', // PENDING_ASSIGNMENT - Orange
          '#3182ce', // PENDING_PSP_APPROVAL - Blue
          '#d69e2e', // ASSIGNED - Yellow
          '#805ad5', // ACCEPTED - Purple
          '#38a169', // IN_PROGRESS - Green
          '#e53e3e', // COMPLETED - Red
          '#2d3748', // CANCELLED - Dark Gray
        ],
      },
    ],
  };

  return (
    <DashboardLayout title="Admin Dashboard" isLoading={isLoading}>
      {/* Key Statistics */}
      <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }} gap={6} mb={8}>
        <StatCard
          title="Total Users"
          value={totalUsers.toLocaleString()}
          subtitle="All registered users"
          icon={<Users size={20} />}
          color="blue"
          isLoading={isLoading}
        />
        <StatCard
          title="Tow Requests"
          value={totalTowRequests.toLocaleString()}
          subtitle={`${completedTowRequests} completed`}
          icon={<Car size={20} />}
          color="green"
          isLoading={isLoading}
        />
        <StatCard
          title="Parking Bookings"
          value={totalBookings.toLocaleString()}
          subtitle={`${ongoingBookings} ongoing`}
          icon={<Building2 size={20} />}
          color="purple"
          isLoading={isLoading}
        />
        <StatCard
          title="System Health"
          value={systemHealth?.uptime?.percentage || 'N/A'}
          subtitle={systemHealth?.status === 'healthy' ? 'All systems operational' : systemHealth?.status === 'degraded' ? 'System degraded' : 'System error'}
          icon={<CheckCircle size={20} />}
          color={systemHealth?.status === 'healthy' ? 'green' : systemHealth?.status === 'degraded' ? 'yellow' : 'red'}
          isLoading={isLoading}
        />
      </Grid>

      {/* Revenue Statistics */}
      {subscriptionStats?.revenue && (
        <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }} gap={6} mb={8}>
          <StatCard
            title="Daily Revenue"
            value={`$${subscriptionStats.revenue.daily.total.toLocaleString()}`}
            subtitle={`${subscriptionStats.revenue.daily.count} payments`}
            icon={<DollarSign size={20} />}
            color="green"
            isLoading={isLoading}
          />
          <StatCard
            title="Monthly Revenue"
            value={`$${subscriptionStats.revenue.monthly.total.toLocaleString()}`}
            subtitle={`${subscriptionStats.revenue.monthly.count} payments`}
            icon={<DollarSign size={20} />}
            color="blue"
            isLoading={isLoading}
          />
          <StatCard
            title="Yearly Revenue"
            value={`$${subscriptionStats.revenue.yearly.total.toLocaleString()}`}
            subtitle={`${subscriptionStats.revenue.yearly.count} payments`}
            icon={<DollarSign size={20} />}
            color="purple"
            isLoading={isLoading}
          />
          <StatCard
            title="Total Revenue"
            value={`$${subscriptionStats.revenue.total.total.toLocaleString()}`}
            subtitle={`${subscriptionStats.revenue.total.count} payments`}
            icon={<DollarSign size={20} />}
            color="orange"
            isLoading={isLoading}
          />
        </Grid>
      )}

      {/* Charts Row */}
      <Grid templateColumns={{ base: '1fr', lg: 'repeat(2, 1fr)' }} gap={6} mb={8}>
        <ChartCard title="User Distribution by Type" isLoading={isLoading}>
          <Box h="300px" display="flex" alignItems="center" justifyContent="center">
            <Doughnut 
              data={userTypeChartData}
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
                      color: labelColor,
                      font: {
                        size: 12,
                        weight: 'normal' as const,
                      },
                      generateLabels: (chart) => {
                        const data = chart.data;
                        if (data.labels && data.datasets && data.datasets[0]) {
                          const dataset = data.datasets[0];
                          const backgroundColor = Array.isArray(dataset.backgroundColor) ? dataset.backgroundColor : [];
                          return data.labels.map((label, i) => {
                            const value = dataset.data[i] as number;
                            const color = backgroundColor[i] as string || primaryColors[0];
                            return {
                              text: `${label} (${value})`,
                              fillStyle: color,
                              strokeStyle: color,
                              lineWidth: 2,
                              pointStyle: 'circle' as const,
                              hidden: false,
                              index: i,
                              fontColor: labelColor,
                            };
                          });
                        }
                        return [];
                      },
                    },
                  },
                  tooltip: {
                    callbacks: {
                      label: (context) => {
                        const label = context.label || '';
                        const value = context.parsed;
                        const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
                        const percentage = ((value / total) * 100).toFixed(1);
                        return `${label}: ${value} (${percentage}%)`;
                      },
                    },
                  },
                },
              }}
            />
          </Box>
        </ChartCard>

        <ChartCard title="Tow Request Status Distribution" isLoading={isLoading}>
          <Box h="300px" display="flex" alignItems="center" justifyContent="center">
            <Bar 
              data={towRequestChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                color: legendColor,
                plugins: {
                  legend: {
                    display: false,
                  },
                  tooltip: {
                    callbacks: {
                      label: (context) => {
                        const label = context.label || '';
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
                      color: legendColor,
                    },
                    grid: {
                      color: gridColor,
                    },
                  },
                  x: {
                    ticks: {
                      color: legendColor,
                      maxRotation: 45,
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
      </Grid>

      {/* License Processing Dashboard */}
      {licenseData && (
        <Grid templateColumns={{ base: '1fr', lg: 'repeat(2, 1fr)' }} gap={6} mb={8}>
          <ChartCard title="AI Reasoning Tokens Usage" isLoading={licenseLoading}>
            <Box h="300px" display="flex" alignItems="center" justifyContent="center">
              <Bar
                data={{
                  labels: licenseData.reasoningTokens?.map((d: any) => d.tool.toUpperCase()) || [],
                  datasets: [
                    {
                      label: 'Tokens Used',
                      data: licenseData.reasoningTokens?.map((d: any) => d.totalTokens) || [],
                      backgroundColor: secondaryColors,
                    },
                  ],
                }}
              />
            </Box>
          </ChartCard>

          <ChartCard title="OpenAI OCR Usage" isLoading={licenseLoading}>
            <Box h="300px" display="flex" alignItems="center" justifyContent="center">
              <Doughnut
                data={{
                  labels: licenseData.openAIOCRSummary?.map((d: any) => d.ocrType.toUpperCase()) || [],
                  datasets: [
                    {
                      label: 'Images Processed',
                      data: licenseData.openAIOCRSummary?.map((d: any) => d.totalImagesProcessed) || [],
                      backgroundColor: secondaryColors,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'bottom',
                      labels: {
                        usePointStyle: true,
                        padding: 20,
                        color: labelColor,
                      },
                    },
                  },
                }}
              />
            </Box>
          </ChartCard>
        </Grid>
      )}

      {/* Recent Activity */}
      <Grid templateColumns={{ base: '1fr', lg: 'repeat(3, 1fr)' }} gap={6}>
        <ChartCard title="Recent Tow Requests" isLoading={isLoading}>
          <Box>
            {towRequestsData?.results?.slice(0, 5).map((req: any, index: number) => (
              <Box key={index} p={3} borderBottom="1px solid" borderColor={borderColor} _last={{ borderBottom: 'none' }}>
                <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                  {req.requesterName}
                </Text>
                <Text fontSize="xs" color={secondaryTextColor}>
                  {req.status} • {new Date(req.createdAt).toLocaleDateString()}
                </Text>
              </Box>
            ))}
          </Box>
        </ChartCard>

        <ChartCard title="System Alerts" isLoading={isLoading}>
          <Box>
            {systemAlerts && systemAlerts.length > 0 ? (
              systemAlerts.slice(0, 5).map((alert: any, index: number) => {
                const getColor = () => {
                  if (alert.severity === 'high' || alert.type === 'error') return 'red.600';
                  if (alert.severity === 'medium' || alert.type === 'warning') return 'orange.600';
                  if (alert.severity === 'low' || alert.type === 'info') return alert.id === 'db-connection' ? 'green.600' : 'blue.600';
                  return 'gray.600';
                };
                const getIcon = () => {
                  if (alert.type === 'error' || alert.severity === 'high') return <AlertTriangle size={16} style={{ display: 'inline', marginRight: '8px' }} />;
                  if (alert.type === 'warning' || alert.severity === 'medium') return <AlertTriangle size={16} style={{ display: 'inline', marginRight: '8px' }} />;
                  if (alert.id === 'db-connection' && alert.type === 'info') return <CheckCircle size={16} style={{ display: 'inline', marginRight: '8px' }} />;
                  return <Clock size={16} style={{ display: 'inline', marginRight: '8px' }} />;
                };
                return (
                  <Box key={alert.id || index} p={3} borderBottom="1px solid" borderColor={borderColor} _last={{ borderBottom: 'none' }}>
                    <Text fontWeight="medium" fontSize="sm" color={getColor()}>
                      {getIcon()}
                      {alert.message}
                    </Text>
                    <Text fontSize="xs" color={secondaryTextColor} mt={1}>
                      {new Date(alert.timestamp).toLocaleString()}
                    </Text>
                  </Box>
                );
              })
            ) : (
              <Box p={3}>
                <Text fontSize="sm" color={secondaryTextColor}>
                  No alerts at this time
                </Text>
              </Box>
            )}
          </Box>
        </ChartCard>

        <ChartCard title="Quick Actions" isLoading={isLoading}>
          <Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor={borderColor} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/admin/users')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                View All Users
              </Text>
            </Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor={borderColor} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/admin/tow-companies')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Manage Tow Companies
              </Text>
            </Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor={borderColor} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/admin/settings')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                System Settings
              </Text>
            </Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor={borderColor} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/admin/logs')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                View Logs
              </Text>
            </Box>
            <Box 
              p={3} 
              cursor="pointer" 
              _hover={{ bg: hoverBgColor }}
              onClick={() => router.push('/reports')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Generate Report
              </Text>
            </Box>
          </Box>
        </ChartCard>
      </Grid>
    </DashboardLayout>
  );
};
