'use client';

import { AlertTriangle, Calendar, Car, CheckCircle, Clock, CreditCard, DollarSign, MapPin } from 'lucide-react';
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

export const RenterDashboard = () => {
  const { self } = useSelf();

  // Theme colors - using actual CSS color values for Chart.js compatibility
  const primaryTextColor = useColorModeValue('#1a202c', '#f7fafc');
  const secondaryTextColor = useColorModeValue('#718096', '#a0aec0');
  const borderColor = useColorModeValue('#e2e8f0', '#4a5568');
  const hoverBgColor = useColorModeValue('#f7fafc', '#2d3748');

  // Fetch user's parking bookings
  const { data: bookingsData, isLoading: bookingsLoading } = useQuery({
    queryKey: ['renter-dashboard-bookings'],
    queryFn: () => queryBookings({ bookedById: self?.id, limit: 1000, page: 1 }),
    staleTime: 5 * 60 * 1000,
    enabled: !!self?.id,
  });

  // Fetch user's tow requests
  const { data: towRequestsData, isLoading: towRequestsLoading } = useQuery({
    queryKey: ['renter-dashboard-tow-requests'],
    queryFn: () => queryTowRequests({ limit: 1000, page: 1 }),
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
    ['PENDING_ASSIGNMENT', 'PENDING_PSP_APPROVAL', 'ASSIGNED'].includes(req.status)
  ).length || 0;
  const completedTowRequests = towRequestsData?.results?.filter((req: any) => req.status === 'COMPLETED').length || 0;

  // Calculate total spending
  const totalSpent = bookingsData?.results?.reduce((sum: number, booking: any) => 
    sum + (booking.payableCharges || 0), 0) || 0;

  const towRequestCosts = towRequestsData?.results
    ?.filter((req: any) => req.status === 'COMPLETED' && req.charges?.subTotal)
    .reduce((sum: number, req: any) => sum + (req.charges?.subTotal || 0), 0) || 0;

  const totalSpending = totalSpent + towRequestCosts;

  // Monthly spending trend (mock data for now)
  const monthlySpending = [
    { month: 'Jan', parking: 120, towing: 0 },
    { month: 'Feb', parking: 150, towing: 85 },
    { month: 'Mar', parking: 180, towing: 0 },
    { month: 'Apr', parking: 140, towing: 120 },
    { month: 'May', parking: 200, towing: 0 },
    { month: 'Jun', parking: 160, towing: 95 },
  ];

  // Chart color palettes
  const primaryColors = useColorModeValue(
    ['#3182ce', '#805ad5', '#38a169', '#d69e2e', '#e53e3e', '#319795', '#d53f8c', '#9f7aea', '#ed8936'],
    ['#63b3ed', '#b794f6', '#68d391', '#f6e05e', '#fc8181', '#4fd1c7', '#f687b3', '#c6f6d5', '#fbb6ce']
  );

  const spendingChartData = {
    labels: monthlySpending.map(item => item.month),
    datasets: [
      {
        label: 'Parking Fees',
        data: monthlySpending.map(item => item.parking),
        backgroundColor: primaryColors[0],
        borderColor: primaryColors[0],
        borderWidth: 2,
      },
      {
        label: 'Towing Costs',
        data: monthlySpending.map(item => item.towing),
        backgroundColor: primaryColors[4],
        borderColor: primaryColors[4],
        borderWidth: 2,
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

  // Current active bookings
  const currentBookings = bookingsData?.results?.filter((booking: any) => 
    booking.status === 'ONGOING' && new Date(booking.parkingEndTime) > new Date()
  ) || [];

  return (
    <DashboardLayout title="My Dashboard" isLoading={isLoading}>
      {/* Key Statistics */}
      <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }} gap={6} mb={8}>
        <StatCard
          title="Active Bookings"
          value={ongoingBookings}
          subtitle="Currently parked"
          icon={<Car size={20} />}
          color="blue"
          isLoading={isLoading}
        />
        <StatCard
          title="Total Bookings"
          value={totalBookings}
          subtitle={`${completedBookings} completed`}
          icon={<Calendar size={20} />}
          color="green"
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
        <StatCard
          title="Total Spent"
          value={`$${totalSpending.toLocaleString()}`}
          subtitle="This year"
          icon={<DollarSign size={20} />}
          color="purple"
          isLoading={isLoading}
        />
      </Grid>

      {/* Secondary Statistics */}
      <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }} gap={6} mb={8}>
        <StatCard
          title="Pending Requests"
          value={pendingTowRequests}
          subtitle="Awaiting response"
          icon={<Clock size={20} />}
          color="yellow"
          isLoading={isLoading}
        />
        <StatCard
          title="Parking Fees"
          value={`$${totalSpent.toLocaleString()}`}
          subtitle="This year"
          icon={<CreditCard size={20} />}
          color="blue"
          isLoading={isLoading}
        />
        <StatCard
          title="Towing Costs"
          value={`$${towRequestCosts.toLocaleString()}`}
          subtitle="This year"
          icon={<AlertTriangle size={20} />}
          color="red"
          isLoading={isLoading}
        />
        <StatCard
          title="Account Status"
          value="Active"
          subtitle="All services available"
          icon={<CheckCircle size={20} />}
          color="green"
          isLoading={isLoading}
        />
      </Grid>

      {/* Charts Row */}
      <Grid templateColumns={{ base: '1fr', lg: 'repeat(2, 1fr)' }} gap={6} mb={8}>
        <ChartCard title="Monthly Spending" isLoading={isLoading}>
          <Box h="300px" display="flex" alignItems="center" justifyContent="center">
            <Bar 
              data={spendingChartData}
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
                        return `${label}: $${value}`;
                      },
                    },
                  },
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      color: secondaryTextColor,
                      callback: function(value) {
                        return '$' + value;
                      },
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

        <ChartCard title="Booking Status" isLoading={isLoading}>
          <Box h="300px" display="flex" alignItems="center" justifyContent="center">
            <Doughnut 
              data={bookingChartData}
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

      {/* Current Bookings */}
      <Grid templateColumns={{ base: '1fr', lg: 'repeat(2, 1fr)' }} gap={6} mb={8}>
        <ChartCard title="Current Parking" isLoading={isLoading}>
          <Box>
            {currentBookings.length > 0 ? (
              currentBookings.map((booking: any, index: number) => (
                <Box key={index} p={3} borderBottom="1px solid" borderColor={borderColor} _last={{ borderBottom: 'none' }}>
                  <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                    License: {booking.licensePlate}
                  </Text>
                  <Text fontSize="xs" color={secondaryTextColor}>
                    Started: {new Date(booking.parkingStartTime).toLocaleString()}
                  </Text>
                  <Text fontSize="xs" color={secondaryTextColor}>
                    Ends: {new Date(booking.parkingEndTime).toLocaleString()}
                  </Text>
                  <Text fontSize="xs" color={secondaryTextColor}>
                    Cost: ${booking.payableCharges}
                  </Text>
                </Box>
              ))
            ) : (
              <Text color={secondaryTextColor} textAlign="center" py={4}>
                No active parking bookings
              </Text>
            )}
          </Box>
        </ChartCard>

        <ChartCard title="Recent Tow Requests" isLoading={isLoading}>
          <Box>
            {towRequestsData?.results?.slice(0, 5).map((req: any, index: number) => (
              <Box key={index} p={3} borderBottom="1px solid" borderColor={borderColor} _last={{ borderBottom: 'none' }}>
                <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                  {req.licensePlates?.[0]?.plateText || 'N/A'}
                </Text>
                <Text fontSize="xs" color={secondaryTextColor}>
                  {req.status} • {new Date(req.createdAt).toLocaleDateString()}
                </Text>
                <Text fontSize="xs" color={secondaryTextColor}>
                  {req.charges?.subTotal ? `$${req.charges.subTotal}` : 'Pending cost'}
                </Text>
              </Box>
            ))}
          </Box>
        </ChartCard>
      </Grid>

      {/* Quick Actions */}
      <Grid templateColumns={{ base: '1fr', lg: 'repeat(3, 1fr)' }} gap={6}>
        <ChartCard title="Parking Services" isLoading={isLoading}>
          <Box>
            <Box p={3} borderBottom="1px solid" borderColor={borderColor} cursor="pointer" _hover={{ bg: hoverBgColor }}>
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Book Parking Space
              </Text>
            </Box>
            <Box p={3} borderBottom="1px solid" borderColor={borderColor} cursor="pointer" _hover={{ bg: hoverBgColor }}>
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                View My Bookings
              </Text>
            </Box>
            <Box p={3} borderBottom="1px solid" borderColor={borderColor} cursor="pointer" _hover={{ bg: hoverBgColor }}>
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Extend Parking
              </Text>
            </Box>
            <Box p={3} cursor="pointer" _hover={{ bg: hoverBgColor }}>
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Parking History
              </Text>
            </Box>
          </Box>
        </ChartCard>

        <ChartCard title="Tow Services" isLoading={isLoading}>
          <Box>
            <Box p={3} borderBottom="1px solid" borderColor={borderColor} cursor="pointer" _hover={{ bg: hoverBgColor }}>
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Request Tow Service
              </Text>
            </Box>
            <Box p={3} borderBottom="1px solid" borderColor={borderColor} cursor="pointer" _hover={{ bg: hoverBgColor }}>
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Track Request
              </Text>
            </Box>
            <Box p={3} borderBottom="1px solid" borderColor={borderColor} cursor="pointer" _hover={{ bg: hoverBgColor }}>
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                View Tow History
              </Text>
            </Box>
            <Box p={3} cursor="pointer" _hover={{ bg: hoverBgColor }}>
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Emergency Contact
              </Text>
            </Box>
          </Box>
        </ChartCard>

        <ChartCard title="Account & Support" isLoading={isLoading}>
          <Box>
            <Box p={3} borderBottom="1px solid" borderColor={borderColor} cursor="pointer" _hover={{ bg: hoverBgColor }}>
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Update Profile
              </Text>
            </Box>
            <Box p={3} borderBottom="1px solid" borderColor={borderColor} cursor="pointer" _hover={{ bg: hoverBgColor }}>
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Payment Methods
              </Text>
            </Box>
            <Box p={3} borderBottom="1px solid" borderColor={borderColor} cursor="pointer" _hover={{ bg: hoverBgColor }}>
              <Text fontWeight="medium" fontSize="sm" color={primaryTextColor}>
                Contact Support
              </Text>
            </Box>
            <Box p={3} cursor="pointer" _hover={{ bg: hoverBgColor }}>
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
