'use client';

import { AlertTriangle, Building2, CheckCircle, Clock, DollarSign, TrendingUp, Truck, Users } from 'lucide-react';
import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Box, Card, CardBody, CardHeader, Grid, Heading, Text } from '@chakra-ui/react';
import { ChartCard, DashboardLayout, StatCard } from './DashboardLayout';

import Link from 'next/link';
import { SubscriptionManagementCard } from '../Shared/SubscriptionManagementCard';
import { getCompanySubscription } from '@/app/_services/subscriptions.service';
import { queryBookings } from '@/app/_services/book-parking.service';
import { queryTowRequests } from '@/app/_services/tow-requests.service';
import { queryUsers } from '@/app/_services/users.service';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useSelf } from '@/app/_hooks/useSelf';
import { useSubscriptionStatus } from '@/app/_hooks/useSubscriptionStatus';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

interface ManagerDashboardProps {
  userType: 'tow-company-manager' | 'apartment-complex-manager' | 'parking-spaces-provider-manager';
}

export const ManagerDashboard = ({ userType }: ManagerDashboardProps) => {
  const router = useRouter();
  const { self } = useSelf();
  const { hasActiveSubscription, isLoading: subscriptionLoading } = useSubscriptionStatus();

  // Theme colors - using actual CSS color values for Chart.js compatibility
  const textColor = useColorModeValue('#1a202c', '#f7fafc');
  const subTextColor = useColorModeValue('#718096', '#a0aec0');
  const borderColor = useColorModeValue('#e2e8f0', '#4a5568');

  // Additional theme colors for subscription warning
  const warningTextColor = useColorModeValue('red.600', 'red.400');
  const warningBgColor = useColorModeValue('gray.50', 'gray.800');
  const warningBorderColor = useColorModeValue('red.200', 'red.700');
  const grayTextColor = useColorModeValue('gray.600', 'gray.300');
  const graySubtextColor = useColorModeValue('gray.500', 'gray.400');
  const headingTextColor = useColorModeValue('gray.800', 'gray.100');
  const hoverBg = useColorModeValue('#f7fafc', '#2d3748');
  const warningBg = useColorModeValue('red.50', 'red.900');

  // Determine the appropriate user types to fetch based on manager type
  const getEmployeeUserType = () => {
    switch (userType) {
      case 'tow-company-manager':
        return 'tow-company-employee';
      case 'apartment-complex-manager':
        return 'apartment-complex-employee';
      case 'parking-spaces-provider-manager':
        return 'parking-spaces-provider-employee';
      default:
        return 'tow-company-employee';
    }
  };

  // Fetch team members
  const { data: teamData, isLoading: teamLoading } = useQuery({
    queryKey: ['manager-dashboard-team', userType],
    queryFn: () => queryUsers({ userType: getEmployeeUserType(), limit: 1000, page: 1 }),
    staleTime: 5 * 60 * 1000,
  });

  // Fetch relevant requests/bookings based on manager type
  const { data: requestsData, isLoading: requestsLoading } = useQuery({
    queryKey: ['manager-dashboard-requests', userType],
    queryFn: async () => {
      if (userType === 'tow-company-manager') {
        return await queryTowRequests({ limit: 1000, page: 1 });
      } else {
        return await queryBookings({ limit: 1000, page: 1 });
      }
    },
    enabled: !!userType,
    staleTime: 5 * 60 * 1000,
  });

  // Get company ID for subscription (only for tow company managers)
  const companyId =
    userType === 'tow-company-manager' ? self?.towCompanyId || (self?.company as any)?._id || self?.company : undefined;

  // Fetch subscription details (only for tow company managers)
  const { data: subscriptionDetails, isLoading: subscriptionDetailsLoading } = useQuery({
    queryKey: ['company-subscription', companyId],
    queryFn: () => getCompanySubscription(companyId!),
    enabled: !!companyId && userType === 'tow-company-manager',
    staleTime: 5 * 60 * 1000,
  });

  // Filter tow requests for this company (only for tow company managers)
  const companyTowRequests = useMemo(() => {
    if (userType !== 'tow-company-manager' || !requestsData?.results) {
      return [];
    }
    return requestsData.results.filter(
      (req: any) =>
        req.towCompanyId === companyId ||
        req.towCompanyId === self?.towCompanyId ||
        req.towCompanyId === (self?.company as any)?._id ||
        req.towCompanyId === self?.company
    );
  }, [userType, requestsData, companyId, self]);

  // Calculate remaining tow requests in current billing period (only for tow company managers)
  const remainingTowRequests = useMemo(() => {
    if (userType !== 'tow-company-manager' || !subscriptionDetails || subscriptionDetails.status !== 'active') {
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
  }, [userType, subscriptionDetails, companyTowRequests]);

  const isLoading = teamLoading || requestsLoading || (userType === 'tow-company-manager' && subscriptionDetailsLoading);

  // Calculate team statistics
  const totalTeamMembers = teamData?.totalResults || 0;
  const activeTeamMembers = teamData?.results?.filter((member: any) => !member.isSuspended).length || 0;
  const suspendedTeamMembers = teamData?.results?.filter((member: any) => member.isSuspended).length || 0;

  // Calculate request/booking statistics
  const totalRequests = requestsData?.totalResults || 0;
  const completedRequests =
    requestsData?.results?.filter((req: any) => req.status === 'COMPLETED' || req.status === 'COMPLETED').length || 0;
  const pendingRequests =
    requestsData?.results?.filter((req: any) =>
      ['PENDING_ASSIGNMENT', 'PENDING_PSP_APPROVAL', 'ASSIGNED'].includes(req.status)
    ).length || 0;
  const inProgressRequests =
    requestsData?.results?.filter((req: any) => ['IN_PROGRESS', 'ACCEPTED'].includes(req.status)).length || 0;

  // Calculate completion rate
  const completionRate = totalRequests > 0 ? ((completedRequests / totalRequests) * 100).toFixed(1) : 0;

  // Calculate revenue (for tow company and parking providers)
  const totalRevenue =
    requestsData?.results
      ?.filter(
        (req: any) =>
          (req.status === 'COMPLETED' || req.status === 'COMPLETED') && (req.charges?.subTotal || req.payableCharges)
      )
      .reduce((sum: number, req: any) => sum + (req.charges?.subTotal || req.payableCharges || 0), 0) || 0;

  // Team performance (mock data)
  const teamPerformance =
    teamData?.results?.slice(0, 5).map((member: any) => ({
      name: member.fullName,
      requests: Math.floor(Math.random() * 20) + 5, // Mock data
      status: member.isSuspended ? 'Suspended' : 'Active',
    })) || [];

  // Chart color palettes
  const primaryColors = useColorModeValue(
    ['#3182ce', '#805ad5', '#38a169', '#d69e2e', '#e53e3e', '#319795', '#d53f8c', '#9f7aea', '#ed8936'],
    ['#63b3ed', '#b794f6', '#68d391', '#f6e05e', '#fc8181', '#4fd1c7', '#f687b3', '#c6f6d5', '#fbb6ce']
  );

  const performanceChartData = {
    labels: teamPerformance.map((member) => member.name.split(' ')[0]),
    datasets: [
      {
        label: 'Requests Handled',
        data: teamPerformance.map((member) => member.requests),
        backgroundColor: primaryColors[0],
        borderColor: primaryColors[0],
        borderWidth: 2,
      },
    ],
  };

  // Status distribution
  const statusDistribution =
    requestsData?.results?.reduce((acc: any, req: any) => {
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

  const getTitle = () => {
    switch (userType) {
      case 'tow-company-manager':
        return 'Tow Company Manager Dashboard';
      case 'apartment-complex-manager':
        return 'Apartment Complex Manager Dashboard';
      case 'parking-spaces-provider-manager':
        return 'Parking Space Provider Manager Dashboard';
      default:
        return 'Manager Dashboard';
    }
  };

  const getRequestLabel = () => {
    switch (userType) {
      case 'tow-company-manager':
        return 'Tow Requests';
      case 'apartment-complex-manager':
        return 'Parking Bookings';
      case 'parking-spaces-provider-manager':
        return 'Parking Bookings';
      default:
        return 'Requests';
    }
  };

  // Calculate statistics for tow company managers using companyTowRequests
  const companyTotalRequests = userType === 'tow-company-manager' ? companyTowRequests.length : totalRequests;
  const companyCompletedRequests =
    userType === 'tow-company-manager'
      ? companyTowRequests.filter((req: any) => req.status === 'COMPLETED').length
      : completedRequests;
  const companyPendingRequests =
    userType === 'tow-company-manager'
      ? companyTowRequests.filter((req: any) =>
          ['PENDING_ASSIGNMENT', 'PENDING_PSP_APPROVAL', 'ASSIGNED'].includes(req.status)
        ).length
      : pendingRequests;
  const companyInProgressRequests =
    userType === 'tow-company-manager'
      ? companyTowRequests.filter((req: any) => ['IN_PROGRESS', 'ACCEPTED'].includes(req.status)).length
      : inProgressRequests;
  const companyTotalRevenue =
    userType === 'tow-company-manager'
      ? companyTowRequests
          .filter((req: any) => req.status === 'COMPLETED' && req.charges?.subTotal)
          .reduce((sum: number, req: any) => sum + (req.charges?.subTotal || 0), 0)
      : totalRevenue;
  const companyCompletionRate =
    companyTotalRequests > 0 ? ((companyCompletedRequests / companyTotalRequests) * 100).toFixed(1) : '0';

  // Status distribution for company tow requests
  const companyStatusDistribution =
    userType === 'tow-company-manager'
      ? companyTowRequests.reduce((acc: any, req: any) => {
          acc[req.status] = (acc[req.status] || 0) + 1;
          return acc;
        }, {})
      : statusDistribution;

  const companyStatusChartData = {
    labels: Object.keys(companyStatusDistribution),
    datasets: [
      {
        data: Object.values(companyStatusDistribution),
        backgroundColor: primaryColors,
      },
    ],
  };

  // Team performance for tow company managers - calculate actual requests per operator
  const companyTeamPerformance =
    userType === 'tow-company-manager' && teamData?.results
      ? teamData.results.slice(0, 5).map((member: any) => {
          const memberRequests = companyTowRequests.filter(
            (req: any) => req.assignedTo === member.id || req.assignedTo === member._id
          );
          return {
            name: member.fullName,
            requests: memberRequests.length,
            completed: memberRequests.filter((req: any) => req.status === 'COMPLETED').length,
            status: member.isSuspended ? 'Suspended' : 'Active',
          };
        })
      : teamPerformance;

  const companyPerformanceChartData = {
    labels: companyTeamPerformance.map((member: any) => member.name.split(' ')[0]),
    datasets: [
      {
        label: 'Requests Handled',
        data: companyTeamPerformance.map((member: any) => member.requests),
        backgroundColor: primaryColors[0],
        borderColor: primaryColors[0],
        borderWidth: 2,
      },
    ],
  };

  // Show comprehensive dashboard for tow company managers
  if (userType === 'tow-company-manager') {
    return (
      <DashboardLayout title={getTitle()} isLoading={isLoading}>
        {/* Subscription and Manager Info */}
        <Grid templateColumns={{ base: '1fr', lg: '1fr 1fr' }} gap={6} mb={8}>
          <SubscriptionManagementCard
            companyId={typeof self?.company === 'string' ? self.company : self?.company?.companyName || ''}
            showFullDetails={true}
          />

          <Card.Root border="1px solid" borderColor={borderColor} borderRadius="lg" bg={warningBgColor} shadow="md">
            <CardHeader>
              <Heading size="md" fontWeight="semibold" color={headingTextColor}>
                Owner Information
              </Heading>
            </CardHeader>
            <CardBody>
              <Text color={grayTextColor} mb={2}>
                <strong>Name:</strong> {self?.fullName || 'N/A'}
              </Text>
              <Text color={grayTextColor} mb={2}>
                <strong>Email:</strong> {self?.email || 'N/A'}
              </Text>
              <Text color={grayTextColor} mb={2}>
                <strong>Status:</strong>{' '}
                {hasActiveSubscription ? (
                  <Text as="span" color="green.500">
                    Active Subscription
                  </Text>
                ) : (
                  <Text as="span" color="red.500">
                    Subscription Required
                  </Text>
                )}
              </Text>
              {remainingTowRequests !== null && (
                <Text color={grayTextColor} mt={3} pt={3} borderTop="1px solid" borderColor={borderColor}>
                  <strong>Tow Requests:</strong> {remainingTowRequests.remaining} remaining ({remainingTowRequests.used}/
                  {remainingTowRequests.limit} used)
                </Text>
              )}
            </CardBody>
          </Card.Root>
        </Grid>

        {/* Key Statistics */}
        <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }} gap={6} mb={8}>
          <StatCard
            title="Total Tow Requests"
            value={companyTotalRequests}
            subtitle={`${companyCompletedRequests} completed`}
            icon={<Truck size={20} />}
            color="blue"
            isLoading={isLoading}
          />
          <StatCard
            title="Completion Rate"
            value={`${companyCompletionRate}%`}
            subtitle="Success rate"
            icon={<CheckCircle size={20} />}
            color="green"
            isLoading={isLoading}
          />
          <StatCard
            title="Total Revenue"
            value={`$${companyTotalRevenue.toLocaleString()}`}
            subtitle="From completed work"
            icon={<DollarSign size={20} />}
            color="purple"
            isLoading={isLoading}
          />
          {remainingTowRequests !== null ? (
            <StatCard
              title="Remaining Requests"
              value={remainingTowRequests.remaining}
              subtitle={`${remainingTowRequests.used} of ${remainingTowRequests.limit} used`}
              icon={<Truck size={20} />}
              color={remainingTowRequests.remaining > 0 ? 'green' : 'red'}
              isLoading={isLoading}
            />
          ) : (
            <StatCard
              title="Remaining Requests"
              value="N/A"
              subtitle="No active subscription"
              icon={<Truck size={20} />}
              color="gray"
              isLoading={isLoading}
            />
          )}
        </Grid>

        {/* Secondary Statistics */}
        <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }} gap={6} mb={8}>
          <StatCard
            title="Team Size"
            value={totalTeamMembers}
            subtitle={`${activeTeamMembers} active`}
            icon={<Users size={20} />}
            color="blue"
            isLoading={isLoading}
          />
          <StatCard
            title="In Progress"
            value={companyInProgressRequests}
            subtitle="Currently active"
            icon={<Clock size={20} />}
            color="yellow"
            isLoading={isLoading}
          />
          <StatCard
            title="Pending"
            value={companyPendingRequests}
            subtitle="Awaiting action"
            icon={<AlertTriangle size={20} />}
            color="orange"
            isLoading={isLoading}
          />
          <StatCard
            title="Suspended Members"
            value={suspendedTeamMembers}
            subtitle="Need attention"
            icon={<AlertTriangle size={20} />}
            color="red"
            isLoading={isLoading}
          />
        </Grid>

        {/* Charts Row */}
        <Grid templateColumns={{ base: '1fr', lg: 'repeat(2, 1fr)' }} gap={6} mb={8}>
          <ChartCard title="Team Performance" isLoading={isLoading}>
            <Box h="300px" display="flex" alignItems="center" justifyContent="center">
              {companyTeamPerformance.length > 0 ? (
                <Bar
                  data={companyPerformanceChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    color: subTextColor,
                    plugins: {
                      legend: {
                        labels: {
                          color: subTextColor,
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
                          color: subTextColor,
                        },
                        grid: {
                          color: borderColor,
                        },
                      },
                      x: {
                        ticks: {
                          color: subTextColor,
                        },
                        grid: {
                          color: borderColor,
                        },
                      },
                    },
                  }}
                />
              ) : (
                <Text color={subTextColor}>No team performance data available</Text>
              )}
            </Box>
          </ChartCard>

          <ChartCard title="Tow Request Status Distribution" isLoading={isLoading}>
            <Box h="300px" display="flex" alignItems="center" justifyContent="center">
              {Object.keys(companyStatusDistribution).length > 0 ? (
                <Doughnut
                  data={companyStatusChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    color: subTextColor,
                    plugins: {
                      legend: {
                        position: 'bottom',
                        labels: {
                          usePointStyle: true,
                          padding: 20,
                          color: subTextColor,
                        },
                      },
                    },
                  }}
                />
              ) : (
                <Text color={subTextColor}>No status data available</Text>
              )}
            </Box>
          </ChartCard>
        </Grid>

        {/* Team and Recent Activity */}
        <Grid templateColumns={{ base: '1fr', lg: 'repeat(2, 1fr)' }} gap={6} mb={8}>
          <ChartCard title="Team Members" isLoading={isLoading}>
            <Box>
              {teamData?.results?.slice(0, 5).map((member: any, index: number) => {
                const memberRequests = companyTowRequests.filter(
                  (req: any) => req.assignedTo === member.id || req.assignedTo === member._id
                );
                return (
                  <Box key={index} p={3} borderBottom="1px solid" borderColor={borderColor} _last={{ borderBottom: 'none' }}>
                    <Text fontWeight="medium" fontSize="sm" color={textColor}>
                      {member.fullName}
                    </Text>
                    <Text fontSize="xs" color={subTextColor}>
                      {member.userType} • {member.isSuspended ? 'Suspended' : 'Active'} • {memberRequests.length} requests
                    </Text>
                    <Text fontSize="xs" color={subTextColor}>
                      Last active: {new Date(member.updatedAt).toLocaleDateString()}
                    </Text>
                  </Box>
                );
              })}
              {(!teamData?.results || teamData.results.length === 0) && (
                <Text p={3} color={subTextColor} fontSize="sm">
                  No team members found
                </Text>
              )}
            </Box>
          </ChartCard>

          <ChartCard title="Recent Tow Requests" isLoading={isLoading}>
            <Box>
              {companyTowRequests.slice(0, 5).map((req: any, index: number) => (
                <Box key={index} p={3} borderBottom="1px solid" borderColor={borderColor} _last={{ borderBottom: 'none' }}>
                  <Text fontWeight="medium" fontSize="sm" color={textColor}>
                    {req.requesterName || 'N/A'}
                  </Text>
                  <Text fontSize="xs" color={subTextColor}>
                    {req.status} • {new Date(req.createdAt).toLocaleDateString()}
                  </Text>
                  <Text fontSize="xs" color={subTextColor}>
                    {req.licensePlates?.[0]?.plateText || 'N/A'} •{' '}
                    {req.assignedToName ? `Assigned to: ${req.assignedToName}` : 'Unassigned'}
                  </Text>
                  {req.charges?.subTotal && (
                    <Text fontSize="xs" color="green.500" fontWeight="medium">
                      ${req.charges.subTotal.toLocaleString()}
                    </Text>
                  )}
                </Box>
              ))}
              {companyTowRequests.length === 0 && (
                <Text p={3} color={subTextColor} fontSize="sm">
                  No tow requests found
                </Text>
              )}
            </Box>
          </ChartCard>
        </Grid>

        {/* Quick Actions */}
        <Grid templateColumns={{ base: '1fr', lg: 'repeat(3, 1fr)' }} gap={6}>
          <ChartCard title="Team Management" isLoading={isLoading}>
            <Box>
              <Box
                p={3}
                borderBottom="1px solid"
                borderColor={borderColor}
                cursor="pointer"
                _hover={{ bg: hoverBg }}
                onClick={() => router.push('/my-tow-company')}
              >
                <Text fontWeight="medium" fontSize="sm" color={textColor}>
                  View All Team Members
                </Text>
              </Box>
              <Box
                p={3}
                borderBottom="1px solid"
                borderColor={borderColor}
                cursor="pointer"
                _hover={{ bg: hoverBg }}
                onClick={() => router.push('/my-tow-company?action=add')}
              >
                <Text fontWeight="medium" fontSize="sm" color={textColor}>
                  Add New Member
                </Text>
              </Box>
              {/* <Box 
                p={3} 
                borderBottom="1px solid" 
                borderColor={borderColor} 
                cursor="pointer" 
                _hover={{ bg: hoverBg }}
                onClick={() => router.push('/managers/team/permissions')}
              >
                <Text fontWeight="medium" fontSize="sm" color={textColor}>
                  Manage Permissions
                </Text>
              </Box> */}
              <Box
                p={3}
                cursor="pointer"
                _hover={{ bg: hoverBg }}
                // TODO
                onClick={() => router.push('/managers/reports/performance')}
              >
                <Text fontWeight="medium" fontSize="sm" color={textColor}>
                  Performance Reports
                </Text>
              </Box>
            </Box>
          </ChartCard>

          <ChartCard title="Tow Request Management" isLoading={isLoading}>
            <Box>
              <Box
                p={3}
                borderBottom="1px solid"
                borderColor={borderColor}
                cursor="pointer"
                _hover={{ bg: hoverBg }}
                
              >
                <Text as={Link} {...{ href: '/tow-requests' }} fontWeight="medium" fontSize="sm" color={textColor}>
                  View All Tow Requests
                </Text>
              </Box>
              <Box
                p={3}
                borderBottom="1px solid"
                borderColor={borderColor}
                cursor="pointer"
                _hover={{ bg: hoverBg }}
                onClick={() => router.push('/managers/reports')}
              >
                <Text fontWeight="medium" fontSize="sm" color={textColor}>
                  Performance Reports
                </Text>
              </Box>
              <Box p={3} cursor="pointer" _hover={{ bg: hoverBg }} onClick={() => router.push('/reports')}>
                <Text fontWeight="medium" fontSize="sm" color={textColor}>
                  Generate Company Report
                </Text>
              </Box>
            </Box>
          </ChartCard>

          <ChartCard title="Administration" isLoading={isLoading}>
            <Box>
              <Box
                p={3}
                borderBottom="1px solid"
                borderColor={borderColor}
                cursor="pointer"
                _hover={{ bg: hoverBg }}
                onClick={() => router.push('/managers/settings')}
              >
                <Text fontWeight="medium" fontSize="sm" color={textColor}>
                  System Settings
                </Text>
              </Box>
              <Box
                p={3}
                borderBottom="1px solid"
                borderColor={borderColor}
                cursor="pointer"
                _hover={{ bg: hoverBg }}
                //TODO
              >
                <Text as={Link} {...{ href: '/managers/export' }} fontWeight="medium" fontSize="sm" color={textColor}>
                  Export Data
                </Text>
              </Box>
              <Box p={3} borderBottom="1px solid" borderColor={borderColor} cursor="pointer" _hover={{ bg: hoverBg }}>
                <Text as={Link} {...{ href: '/auth/contact-support' }} fontWeight="medium" fontSize="sm" color={textColor}>
                  Contact Support
                </Text>
              </Box>
              <Box p={3} cursor="pointer" _hover={{ bg: hoverBg }} onClick={() => router.push('/managers/logs')}>
                <Text fontWeight="medium" fontSize="sm" color={textColor}>
                  View Activity Logs
                </Text>
              </Box>
            </Box>
          </ChartCard>
        </Grid>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title={getTitle()} isLoading={isLoading}>
      {/* Key Statistics */}
      <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }} gap={6} mb={8}>
        <StatCard
          title="Team Size"
          value={totalTeamMembers}
          subtitle={`${activeTeamMembers} active`}
          icon={<Users size={20} />}
          color="blue"
          isLoading={isLoading}
        />
        <StatCard
          title={getRequestLabel()}
          value={totalRequests}
          subtitle={`${completedRequests} completed`}
          icon={(userType as string) === 'tow-company-manager' ? <Truck size={20} /> : <Building2 size={20} />}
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
          title="Monthly Revenue"
          value={`$${totalRevenue.toLocaleString()}`}
          subtitle="From completed work"
          icon={<DollarSign size={20} />}
          color="purple"
          isLoading={isLoading}
        />
      </Grid>

      {/* Secondary Statistics */}
      <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }} gap={6} mb={8}>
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
          subtitle="Awaiting action"
          icon={<AlertTriangle size={20} />}
          color="orange"
          isLoading={isLoading}
        />
        <StatCard
          title="Suspended Members"
          value={suspendedTeamMembers}
          subtitle="Need attention"
          icon={<AlertTriangle size={20} />}
          color="red"
          isLoading={isLoading}
        />
      </Grid>

      {/* Charts Row */}
      <Grid templateColumns={{ base: '1fr', lg: 'repeat(2, 1fr)' }} gap={6} mb={8}>
        <ChartCard title="Team Performance" isLoading={isLoading}>
          <Box h="300px" display="flex" alignItems="center" justifyContent="center">
            <Bar
              data={performanceChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                color: subTextColor,
                plugins: {
                  legend: {
                    labels: {
                      color: subTextColor,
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
                      color: subTextColor,
                    },
                    grid: {
                      color: borderColor,
                    },
                  },
                  x: {
                    ticks: {
                      color: subTextColor,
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

        <ChartCard title={`${getRequestLabel()} Status Distribution`} isLoading={isLoading}>
          <Box h="300px" display="flex" alignItems="center" justifyContent="center">
            <Doughnut
              data={statusChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                color: subTextColor,
                plugins: {
                  legend: {
                    position: 'bottom',
                    labels: {
                      usePointStyle: true,
                      padding: 20,
                      color: subTextColor,
                    },
                  },
                },
              }}
            />
          </Box>
        </ChartCard>
      </Grid>

      {/* Team Management */}
      <Grid templateColumns={{ base: '1fr', lg: 'repeat(2, 1fr)' }} gap={6} mb={8}>
        <ChartCard title="Team Members" isLoading={isLoading}>
          <Box>
            {teamData?.results?.slice(0, 5).map((member: any, index: number) => (
              <Box key={index} p={3} borderBottom="1px solid" borderColor={borderColor} _last={{ borderBottom: 'none' }}>
                <Text fontWeight="medium" fontSize="sm" color={textColor}>
                  {member.fullName}
                </Text>
                <Text fontSize="xs" color={subTextColor}>
                  {member.userType} • {member.isSuspended ? 'Suspended' : 'Active'}
                </Text>
                <Text fontSize="xs" color={subTextColor}>
                  Last active: {new Date(member.updatedAt).toLocaleDateString()}
                </Text>
              </Box>
            ))}
          </Box>
        </ChartCard>

        <ChartCard title="Recent Activity" isLoading={isLoading}>
          <Box>
            {requestsData?.results?.slice(0, 5).map((req: any, index: number) => (
              <Box key={index} p={3} borderBottom="1px solid" borderColor={borderColor} _last={{ borderBottom: 'none' }}>
                <Text fontWeight="medium" fontSize="sm" color={textColor}>
                  {req.requesterName || req.bookedById?.fullName || 'N/A'}
                </Text>
                <Text fontSize="xs" color={subTextColor}>
                  {req.status} • {new Date(req.createdAt).toLocaleDateString()}
                </Text>
                <Text fontSize="xs" color={subTextColor}>
                  {req.licensePlates?.[0]?.plateText || req.licensePlate || 'N/A'}
                </Text>
              </Box>
            ))}
          </Box>
        </ChartCard>
      </Grid>

      {/* Quick Actions */}
      <Grid templateColumns={{ base: '1fr', lg: 'repeat(3, 1fr)' }} gap={6}>
        <ChartCard title="Team Management" isLoading={isLoading}>
          <Box>
            <Box
              p={3}
              borderBottom="1px solid"
              borderColor={borderColor}
              cursor="pointer"
              _hover={{ bg: hoverBg }}
              as={Link}
              {...{ href: '/managers/team' }}
            >
              <Text fontWeight="medium" fontSize="sm" color={textColor}>
                View All Team Members
              </Text>
            </Box>
            <Box
              p={3}
              borderBottom="1px solid"
              borderColor={borderColor}
              cursor="pointer"
              _hover={{ bg: hoverBg }}
              as={Link}
              {...{ href: '/managers/team/add' }}
            >
              <Text fontWeight="medium" fontSize="sm" color={textColor}>
                Add New Member
              </Text>
            </Box>
            {/* <Box
              p={3}
              borderBottom="1px solid"
              borderColor={borderColor}
              cursor="pointer"
              _hover={{ bg: hoverBg }}
              as={Link}
              {...{ href: '/managers/team/permissions' }}
            >
              <Text fontWeight="medium" fontSize="sm" color={textColor}>
                Manage Permissions
              </Text>
            </Box> */}
            <Box
              p={3}
              cursor="pointer"
              _hover={{ bg: hoverBg }}
              onClick={() => router.push('/managers/reports/performance')}
            >
              <Text fontWeight="medium" fontSize="sm" color={textColor}>
                Performance Reports
              </Text>
            </Box>
          </Box>
        </ChartCard>

        <ChartCard title="Request Management" isLoading={isLoading}>
          <Box>
            <Box
              p={3}
              borderBottom="1px solid"
              borderColor={borderColor}
              cursor="pointer"
              _hover={{ bg: hoverBg }}
              as={Link}
              {...{ href: `/managers/${userType === 'apartment-complex-manager' ? 'bookings' : 'requests'}` }}
            >
              <Text fontWeight="medium" fontSize="sm" color={textColor}>
                View All {getRequestLabel()}
              </Text>
            </Box>
            <Box
              p={3}
              borderBottom="1px solid"
              borderColor={borderColor}
              cursor="pointer"
              _hover={{ bg: hoverBg }}
              onClick={() =>
                router.push(`/managers/${userType === 'apartment-complex-manager' ? 'bookings' : 'requests'}/assign`)
              }
            >
              <Text fontWeight="medium" fontSize="sm" color={textColor}>
                Assign to Team Member
              </Text>
            </Box>
            <Box
              p={3}
              borderBottom="1px solid"
              borderColor={borderColor}
              cursor="pointer"
              _hover={{ bg: hoverBg }}
              onClick={() => router.push(`/managers/${userType === 'apartment-complex-manager' ? 'bookings' : 'requests'}`)}
            >
              <Text fontWeight="medium" fontSize="sm" color={textColor}>
                Update Status
              </Text>
            </Box>
            <Box p={3} cursor="pointer" _hover={{ bg: hoverBg }} onClick={() => router.push('/managers/reports')}>
              <Text fontWeight="medium" fontSize="sm" color={textColor}>
                Generate Reports
              </Text>
            </Box>
          </Box>
        </ChartCard>

        <ChartCard title="Administration" isLoading={isLoading}>
          <Box>
            <Box
              p={3}
              borderBottom="1px solid"
              borderColor={borderColor}
              cursor="pointer"
              _hover={{ bg: hoverBg }}
              onClick={() => router.push('/managers/settings')}
            >
              <Text fontWeight="medium" fontSize="sm" color={textColor}>
                System Settings
              </Text>
            </Box>
            <Box
              p={3}
              borderBottom="1px solid"
              borderColor={borderColor}
              cursor="pointer"
              _hover={{ bg: hoverBg }}
              onClick={() => router.push('/managers/export')}
            >
              <Text fontWeight="medium" fontSize="sm" color={textColor}>
                Export Data
              </Text>
            </Box>
            <Box
              p={3}
              borderBottom="1px solid"
              borderColor={borderColor}
              cursor="pointer"
              _hover={{ bg: hoverBg }}
              onClick={() => router.push('/support')}
            >
              <Text fontWeight="medium" fontSize="sm" color={textColor}>
                Contact Support
              </Text>
            </Box>
            <Box p={3} cursor="pointer" _hover={{ bg: hoverBg }} onClick={() => router.push('/managers/logs')}>
              <Text fontWeight="medium" fontSize="sm" color={textColor}>
                View Activity Logs
              </Text>
            </Box>
          </Box>
        </ChartCard>
      </Grid>
    </DashboardLayout>
  );
};
