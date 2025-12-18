'use client';

import { Box, Grid, Text } from '@chakra-ui/react';
import { ChartCard, DashboardLayout, StatCard } from './DashboardLayout';
import { CheckCircle, DollarSign, Users } from 'lucide-react';
import { getSystemAlerts, getSystemHealth } from '@/app/_services/admin.service';

import { getSubscriptionStats } from '@/app/_services/admin-subscriptions.service';
import { queryUsers } from '@/app/_services/users.service';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

export const AdminDashboard = () => {
  const router = useRouter();
  
  // Theme colors - using Chakra UI theme tokens for proper theme adaptation
  const primaryTextColor = useColorModeValue('gray.900', 'gray.100');
  const secondaryTextColor = useColorModeValue('gray.600', 'gray.400');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const hoverBgColor = useColorModeValue('gray.50', 'gray.800');
  
  // Fetch dashboard data
  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ['admin-dashboard-users'],
    queryFn: () => queryUsers({ userType: 'ALL', limit: 1000, page: 1 }),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const { data: subscriptionStats, isLoading: subscriptionStatsLoading } = useQuery({
    queryKey: ['admin-dashboard-subscription-stats'],
    queryFn: getSubscriptionStats,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const { data: systemHealth, isLoading: systemHealthLoading } = useQuery({
    queryKey: ['admin-dashboard-system-health'],
    queryFn: getSystemHealth,
    staleTime: 1 * 60 * 1000, // 1 minute
    refetchInterval: 2 * 60 * 1000, // Refetch every 2 minutes
  });

  const { data: systemAlerts, isLoading: systemAlertsLoading } = useQuery({
    queryKey: ['admin-dashboard-system-alerts'],
    queryFn: getSystemAlerts,
    staleTime: 1 * 60 * 1000, // 1 minute
    refetchInterval: 2 * 60 * 1000, // Refetch every 2 minutes
  });

  const isLoading = usersLoading || subscriptionStatsLoading || systemHealthLoading || systemAlertsLoading;

  // Calculate statistics
  const totalUsers = usersData?.totalResults || 0;

  return (
    <DashboardLayout title="Admin Dashboard" isLoading={isLoading}>
      {/* Key Statistics */}
      <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }} gap={6} mb={8}>
        <StatCard
          title="Total Users"
          value={totalUsers.toLocaleString()}
          subtitle="All registered users"
          icon={<Users size={20} />}
          color="blue"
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
        {subscriptionStats?.revenue && (
          <StatCard
            title="Total Revenue"
            value={`$${subscriptionStats.revenue.total.total.toLocaleString()}`}
            subtitle={`${subscriptionStats.revenue.total.count} payments`}
            icon={<DollarSign size={20} />}
            color="green"
            isLoading={isLoading}
          />
        )}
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

      {/* System Alerts and Quick Actions */}
      <Grid templateColumns={{ base: '1fr', lg: 'repeat(2, 1fr)' }} gap={6}>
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
                return (
                  <Box key={alert.id || index} p={3} borderBottom="1px solid" borderColor={borderColor} _last={{ borderBottom: 'none' }}>
                    <Text fontWeight="medium" fontSize="sm" color={getColor()}>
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
              onClick={() => router.push('/subscription-management')}
            >
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Subscription Management
              </Text>
            </Box>
          </Box>
        </ChartCard>
      </Grid>
    </DashboardLayout>
  );
};
