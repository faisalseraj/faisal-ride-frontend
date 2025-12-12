'use client';

import { AlertTriangle, Car, CheckCircle, Clock, DollarSign, MapPin, TrendingUp, Users } from 'lucide-react';
import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Box, Grid, Text } from '@chakra-ui/react';
import { ChartCard, DashboardLayout, StatCard } from './DashboardLayout';

import { queryBookings } from '@/app/_services/book-parking.service';
import { queryTowRequests } from '@/app/_services/tow-requests.service';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useQuery } from '@tanstack/react-query';
import { useSelf } from '@/app/_hooks/useSelf';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

export const ParkingSpaceProviderDashboard = () => {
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

  // Fetch parking bookings for this provider
  const { data: bookingsData, isLoading: bookingsLoading } = useQuery({
    queryKey: ['parking-space-provider-dashboard'],
    queryFn: () => queryBookings({  limit: 1000, page: 1 }),
    staleTime: 5 * 60 * 1000,
    enabled: !!self?.id,
  });

  // Fetch tow requests for this provider
  const { data: towRequestsData, isLoading: towRequestsLoading } = useQuery({
    queryKey: ['parking-space-provider-tow-requests'],
    queryFn: () => queryTowRequests({  limit: 1000, page: 1 }),
    staleTime: 5 * 60 * 1000,
    enabled: !!self?.id,
  });

  const isLoading = bookingsLoading || towRequestsLoading;

  // Calculate statistics
  const totalBookings = bookingsData?.totalResults || 0;
  const ongoingBookings = bookingsData?.results?.filter((booking: any) => booking.status === 'ONGOING').length || 0;
  const completedBookings = bookingsData?.results?.filter((booking: any) => booking.status === 'COMPLETED').length || 0;

  const totalTowRequests = towRequestsData?.totalResults || 0;
  const pendingTowRequests = towRequestsData?.results?.filter((req: any) => 
    ['PENDING_ASSIGNMENT', 'PENDING_PSP_APPROVAL'].includes(req.status)
  ).length || 0;
  const completedTowRequests = towRequestsData?.results?.filter((req: any) => req.status === 'COMPLETED').length || 0;

  // Calculate revenue
  const totalRevenue = bookingsData?.results?.reduce((sum: number, booking: any) => 
    sum + (booking.payableCharges || 0), 0) || 0;

  // Calculate utilization rate (mock data for now)
  const totalSpaces = 50; // This would come from provider settings
  const utilizationRate = totalSpaces > 0 ? ((ongoingBookings / totalSpaces) * 100).toFixed(1) : 0;

  // Monthly revenue trend (mock data)
  const monthlyRevenue = [
    { month: 'Jan', revenue: 3200, bookings: 45 },
    { month: 'Feb', revenue: 3800, bookings: 52 },
    { month: 'Mar', revenue: 3500, bookings: 48 },
    { month: 'Apr', revenue: 4200, bookings: 58 },
    { month: 'May', revenue: 3900, bookings: 54 },
    { month: 'Jun', revenue: 4600, bookings: 62 },
  ];

  const revenueChartData = {
    labels: monthlyRevenue.map(item => item.month),
    datasets: [
      {
        label: 'Revenue ($)',
        data: monthlyRevenue.map(item => item.revenue),
        backgroundColor: primaryColors[0],
        borderColor: primaryColors[0],
        borderWidth: 2,
      },
      {
        label: 'Bookings',
        data: monthlyRevenue.map(item => item.bookings),
        backgroundColor: primaryColors[2],
        borderColor: primaryColors[2],
        borderWidth: 2,
        yAxisID: 'y1',
      },
    ],
  };

  // Booking status distribution
  const bookingStatusDistribution = {
    'ONGOING': ongoingBookings,
    'COMPLETED': completedBookings,
  };

  const bookingChartData = {
    labels: Object.keys(bookingStatusDistribution),
    datasets: [
      {
        data: Object.values(bookingStatusDistribution),
        backgroundColor: [primaryColors[2], primaryColors[8]],
      },
    ],
  };

  // Recent bookings
  const recentBookings = bookingsData?.results?.slice(0, 5) || [];

  return (
    <DashboardLayout title="Parking Space Provider Dashboard" isLoading={isLoading}>
      {/* Key Statistics */}
      <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }} gap={6} mb={8}>
        <StatCard
          title="Total Bookings"
          value={totalBookings}
          subtitle={`${ongoingBookings} active`}
          icon={<Car size={20} />}
          color="blue"
          isLoading={isLoading}
        />
        <StatCard
          title="Monthly Revenue"
          value={`$${totalRevenue.toLocaleString()}`}
          subtitle="From parking fees"
          icon={<DollarSign size={20} />}
          color="green"
          isLoading={isLoading}
        />
        <StatCard
          title="Utilization Rate"
          value={`${utilizationRate}%`}
          subtitle="Space occupancy"
          icon={<MapPin size={20} />}
          color="purple"
          isLoading={isLoading}
        />
        <StatCard
          title="Tow Requests"
          value={totalTowRequests}
          subtitle={`${completedTowRequests} completed`}
          icon={<AlertTriangle size={20} />}
          color="orange"
          isLoading={isLoading}
        />
      </Grid>

      {/* Secondary Statistics */}
      <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }} gap={6} mb={8}>
        <StatCard
          title="Active Spaces"
          value={ongoingBookings}
          subtitle="Currently occupied"
          icon={<Clock size={20} />}
          color="yellow"
          isLoading={isLoading}
        />
        <StatCard
          title="Available Spaces"
          value={totalSpaces - ongoingBookings}
          subtitle="Ready for booking"
          icon={<CheckCircle size={20} />}
          color="green"
          isLoading={isLoading}
        />
        <StatCard
          title="Pending Requests"
          value={pendingTowRequests}
          subtitle="Awaiting approval"
          icon={<AlertTriangle size={20} />}
          color="red"
          isLoading={isLoading}
        />
        <StatCard
          title="Completion Rate"
          value={`${totalBookings > 0 ? ((completedBookings / totalBookings) * 100).toFixed(1) : 0}%`}
          subtitle="Booking success rate"
          icon={<TrendingUp size={20} />}
          color="blue"
          isLoading={isLoading}
        />
      </Grid>

      {/* Charts Row */}
      <Grid templateColumns={{ base: '1fr', lg: 'repeat(2, 1fr)' }} gap={6} mb={8}>
        <ChartCard title="Monthly Revenue & Bookings" isLoading={isLoading}>
          <Box h="300px" display="flex" alignItems="center" justifyContent="center">
            <Bar 
              data={revenueChartData}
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

        <ChartCard title="Booking Status Distribution" isLoading={isLoading}>
          <Box h="300px" display="flex" alignItems="center" justifyContent="center">
            <Doughnut 
              data={bookingChartData}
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
        <ChartCard title="Recent Bookings" isLoading={isLoading}>
          <Box>
            {recentBookings.length > 0 ? (
              recentBookings.map((booking: any, index: number) => (
                <Box key={index} p={3} borderBottom="1px solid" borderColor={borderColor} _last={{ borderBottom: 'none' }}>
                  <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                    License: {booking.licensePlate}
                  </Text>
                  <Text fontSize="xs" color={secondaryTextColor}>
                    {booking.status} • {new Date(booking.parkingStartTime).toLocaleDateString()}
                  </Text>
                  <Text fontSize="xs" color={secondaryTextColor}>
                    Duration: {booking.parkingTime} hours • ${booking.payableCharges}
                  </Text>
                </Box>
              ))
            ) : (
              <Text color={secondaryTextColor} textAlign="center" py={4}>
                No recent bookings
              </Text>
            )}
          </Box>
        </ChartCard>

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
                <Text fontSize="xs" color={secondaryTextColor}>
                  {req.licensePlates?.[0]?.plateText || 'N/A'}
                </Text>
              </Box>
            ))}
          </Box>
        </ChartCard>
      </Grid>

      {/* Quick Actions */}
      <Grid templateColumns={{ base: '1fr', lg: 'repeat(3, 1fr)' }} gap={6}>
        <ChartCard title="Space Management" isLoading={isLoading}>
          <Box>
            <Box p={3} borderBottom="1px solid" borderColor={borderColor} cursor="pointer" _hover={{ bg: hoverBgColor }}>
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                View All Bookings
              </Text>
            </Box>
            <Box p={3} borderBottom="1px solid" borderColor={borderColor} cursor="pointer" _hover={{ bg: hoverBgColor }}>
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Manage Spaces
              </Text>
            </Box>
            <Box p={3} borderBottom="1px solid" borderColor={borderColor} cursor="pointer" _hover={{ bg: hoverBgColor }}>
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Set Pricing
              </Text>
            </Box>
            <Box p={3} cursor="pointer" _hover={{ bg: hoverBgColor }}>
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Generate QR Code
              </Text>
            </Box>
          </Box>
        </ChartCard>

        <ChartCard title="Tow Services" isLoading={isLoading}>
          <Box>
            <Box p={3} borderBottom="1px solid" borderColor={borderColor} cursor="pointer" _hover={{ bg: hoverBgColor }}>
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                View Tow Requests
              </Text>
            </Box>
            <Box p={3} borderBottom="1px solid" borderColor={borderColor} cursor="pointer" _hover={{ bg: hoverBgColor }}>
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Approve Request
              </Text>
            </Box>
            <Box p={3} borderBottom="1px solid" borderColor={borderColor} cursor="pointer" _hover={{ bg: hoverBgColor }}>
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Contact Tow Company
              </Text>
            </Box>
            <Box p={3} cursor="pointer" _hover={{ bg: hoverBgColor }}>
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Emergency Contact
              </Text>
            </Box>
          </Box>
        </ChartCard>

        <ChartCard title="Reports & Settings" isLoading={isLoading}>
          <Box>
            <Box p={3} borderBottom="1px solid" borderColor={borderColor} cursor="pointer" _hover={{ bg: hoverBgColor }}>
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Revenue Report
              </Text>
            </Box>
            <Box p={3} borderBottom="1px solid" borderColor={borderColor} cursor="pointer" _hover={{ bg: hoverBgColor }}>
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Export Data
              </Text>
            </Box>
            <Box p={3} borderBottom="1px solid" borderColor={borderColor} cursor="pointer" _hover={{ bg: hoverBgColor }}>
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Account Settings
              </Text>
            </Box>
            <Box p={3} cursor="pointer" _hover={{ bg: hoverBgColor }}>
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
