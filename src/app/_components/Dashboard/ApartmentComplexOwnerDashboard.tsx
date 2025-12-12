'use client';

import { AlertTriangle, Building2, Car, CheckCircle, Clock, DollarSign, MapPin, Users } from 'lucide-react';
import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Box, Grid, Text } from '@chakra-ui/react';
import { ChartCard, DashboardLayout, StatCard } from './DashboardLayout';
import { getApartmentComplexStatus, queryCompanies } from '@/app/_services/apartmentComplex.service';

import { queryBookings } from '@/app/_services/book-parking.service';
import { queryTowRequests } from '@/app/_services/tow-requests.service';
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useSelf } from '@/app/_hooks/useSelf';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

export const ApartmentComplexOwnerDashboard = () => {
  const router = useRouter();
  const { self } = useSelf();

  // Fetch apartment complex data
  const { data: apartmentComplexesData, isLoading: apartmentLoading } = useQuery({
    queryKey: ['apartment-complex-owner-dashboard'],
    queryFn: () => queryCompanies({ userType: 'apartment-complex-owner', limit: 1000, page: 1 }),
    staleTime: 5 * 60 * 1000,
  });

  // Fetch tow requests for this owner
  const { data: towRequestsData, isLoading: towRequestsLoading } = useQuery({
    queryKey: ['apartment-complex-owner-tow-requests'],
    queryFn: () => queryTowRequests({ limit: 1000, page: 1 }),
    staleTime: 5 * 60 * 1000,
  });

  // Fetch parking bookings
  const { data: bookingsData, isLoading: bookingsLoading } = useQuery({
    queryKey: ['apartment-complex-owner-bookings'],
    queryFn: () => queryBookings({ limit: 1000, page: 1 }),
    staleTime: 5 * 60 * 1000,
  });

  // Get the first apartment complex ID for status check
  const firstComplexId = apartmentComplexesData?.results?.[0]?._id || apartmentComplexesData?.results?.[0]?.id;

  const { data: complexStatus, isLoading: statusLoading } = useQuery({
    queryKey: ['apartment-complex-status', firstComplexId],
    queryFn: () => getApartmentComplexStatus(firstComplexId!),
    enabled: !!firstComplexId,
    staleTime: 1 * 60 * 1000, // 1 minute
    refetchInterval: 2 * 60 * 1000, // Refetch every 2 minutes
  });

  const isLoading = apartmentLoading || towRequestsLoading || bookingsLoading || statusLoading;

  // Calculate statistics
  const totalComplexes = apartmentComplexesData?.totalResults || 0;
  const totalApartments = apartmentComplexesData?.results?.reduce((sum: number, complex: any) => 
    sum + (complex.apartments?.length || 0), 0) || 0;
  const totalParkingSpaces = apartmentComplexesData?.results?.reduce((sum: number, complex: any) => 
    sum + (complex.totalParkingSpaces || 0), 0) || 0;
  const availableParkingSpaces = apartmentComplexesData?.results?.reduce((sum: number, complex: any) => 
    sum + (complex.availableParkingSpaces || 0), 0) || 0;

  // Calculate revenue from bookings
  const totalRevenue = bookingsData?.results?.reduce((sum: number, booking: any) => 
    sum + (booking.payableCharges || 0), 0) || 0;

  // Tow requests related to apartment complexes
  const complexTowRequests = towRequestsData?.results?.filter((req: any) => 
    apartmentComplexesData?.results?.some((complex: any) => 
      complex._id === req.requestCreatedBy
    )
  ) || [];

  const completedTowRequests = complexTowRequests.filter((req: any) => req.status === 'COMPLETED').length;
  const pendingTowRequests = complexTowRequests.filter((req: any) => 
    ['PENDING_ASSIGNMENT', 'PENDING_PSP_APPROVAL', 'ASSIGNED'].includes(req.status)
  ).length;

  // Monthly revenue trend - calculated from actual booking data (last 6 months)
  const monthlyRevenue = useMemo(() => {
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
      
      const monthBookings = bookingsData?.results?.filter((booking: any) => {
        const bookingDate = new Date(booking.createdAt);
        return bookingDate >= monthStart && bookingDate <= monthEnd;
      }) || [];
      
      return {
        month: monthNames[actualMonthIndex],
        revenue: monthBookings.reduce((sum: number, b: any) => sum + (b.payableCharges || 0), 0)
      };
    });
  }, [bookingsData]);

  const revenueChartData = {
    labels: monthlyRevenue.map(item => item.month),
    datasets: [
      {
        label: 'Revenue ($)',
        data: monthlyRevenue.map(item => item.revenue),
        backgroundColor: '#3182ce',
        borderColor: '#3182ce',
        borderWidth: 2,
      },
    ],
  };

  // Parking utilization
  const utilizationRate = totalParkingSpaces > 0 ? 
    ((totalParkingSpaces - availableParkingSpaces) / totalParkingSpaces * 100).toFixed(1) : 0;

  const utilizationChartData = {
    labels: ['Occupied', 'Available'],
    datasets: [
      {
        data: [totalParkingSpaces - availableParkingSpaces, availableParkingSpaces],
        backgroundColor: ['#38a169', '#e2e8f0'],
      },
    ],
  };

  return (
    <DashboardLayout title="Apartment Complex Owner Dashboard" isLoading={isLoading}>
      {/* Key Statistics */}
      <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }} gap={6} mb={8}>
        <StatCard
          title="Total Complexes"
          value={totalComplexes}
          subtitle="Under management"
          icon={<Building2 size={20} />}
          color="blue"
          isLoading={isLoading}
        />
        <StatCard
          title="Total Apartments"
          value={totalApartments}
          subtitle="Across all complexes"
          icon={<Users size={20} />}
          color="green"
          isLoading={isLoading}
        />
        <StatCard
          title="Parking Spaces"
          value={totalParkingSpaces}
          subtitle={`${availableParkingSpaces} available`}
          icon={<Car size={20} />}
          color="purple"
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
      </Grid>

      {/* Secondary Statistics */}
      <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }} gap={6} mb={8}>
        <StatCard
          title="Utilization Rate"
          value={`${utilizationRate}%`}
          subtitle="Parking space usage"
          icon={<MapPin size={20} />}
          color="orange"
          isLoading={isLoading}
        />
        <StatCard
          title="Tow Requests"
          value={complexTowRequests.length}
          subtitle={`${completedTowRequests} completed`}
          icon={<AlertTriangle size={20} />}
          color="red"
          isLoading={isLoading}
        />
        <StatCard
          title="Pending Requests"
          value={pendingTowRequests}
          subtitle="Awaiting action"
          icon={<Clock size={20} />}
          color="yellow"
          isLoading={isLoading}
        />
        <StatCard
          title="System Status"
          value={complexStatus?.status ? complexStatus.status.charAt(0).toUpperCase() + complexStatus.status.slice(1) : 'N/A'}
          subtitle={complexStatus?.message || 'Checking status...'}
          icon={<CheckCircle size={20} />}
          color={complexStatus?.status === 'active' ? 'green' : complexStatus?.status === 'warning' ? 'yellow' : complexStatus?.status === 'error' ? 'red' : 'gray'}
          isLoading={isLoading}
        />
      </Grid>

      {/* Charts Row */}
      <Grid templateColumns={{ base: '1fr', lg: 'repeat(2, 1fr)' }} gap={6} mb={8}>
        <ChartCard title="Monthly Revenue Trend" isLoading={isLoading}>
          <Box h="300px" display="flex" alignItems="center" justifyContent="center">
            <Bar data={revenueChartData} />
          </Box>
        </ChartCard>

        <ChartCard title="Parking Space Utilization" isLoading={isLoading}>
          <Box h="300px" display="flex" alignItems="center" justifyContent="center">
            <Doughnut 
              data={utilizationChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'bottom',
                    labels: {
                      usePointStyle: true,
                      padding: 20,
                    },
                  },
                },
              }}
            />
          </Box>
        </ChartCard>
      </Grid>

      {/* Complex Details */}
      <Grid templateColumns={{ base: '1fr', lg: 'repeat(2, 1fr)' }} gap={6} mb={8}>
        <ChartCard title="Complex Overview" isLoading={isLoading}>
          <Box>
            {apartmentComplexesData?.results?.slice(0, 5).map((complex: any, index: number) => (
              <Box key={index} p={3} borderBottom="1px solid" borderColor="gray.200" _last={{ borderBottom: 'none' }}>
                <Text fontWeight="medium" fontSize="sm" color="gray.900">
                  {complex.apartmentComplexName}
                </Text>
                <Text fontSize="xs" color="gray.500">
                  {complex.apartments?.length || 0} apartments • {complex.totalParkingSpaces || 0} parking spaces
                </Text>
                <Text fontSize="xs" color="gray.500">
                  {complex.availableParkingSpaces || 0} available
                </Text>
              </Box>
            ))}
          </Box>
        </ChartCard>

        <ChartCard title="Recent Tow Requests" isLoading={isLoading}>
          <Box>
            {complexTowRequests.slice(0, 5).map((req: any, index: number) => (
              <Box key={index} p={3} borderBottom="1px solid" borderColor="gray.200" _last={{ borderBottom: 'none' }}>
                <Text fontWeight="medium" fontSize="sm" color="gray.900">
                  {req.requesterName}
                </Text>
                <Text fontSize="xs" color="gray.500">
                  {req.status} • {new Date(req.createdAt).toLocaleDateString()}
                </Text>
                <Text fontSize="xs" color="gray.500">
                  {req.licensePlates?.[0]?.plateText || 'N/A'}
                </Text>
              </Box>
            ))}
          </Box>
        </ChartCard>
      </Grid>

      {/* Quick Actions */}
      <Grid templateColumns={{ base: '1fr', lg: 'repeat(3, 1fr)' }} gap={6}>
        <ChartCard title="Property Management" isLoading={isLoading}>
          <Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor="gray.200" 
              cursor="pointer" 
              _hover={{ bg: 'gray.50' }}
              onClick={() => router.push('/apartment-complex/properties/add')}
            >
              <Text fontWeight="medium" fontSize="sm" color="gray.900">
                Add New Complex
              </Text>
            </Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor="gray.200" 
              cursor="pointer" 
              _hover={{ bg: 'gray.50' }}
              onClick={() => router.push('/apartment-complex/properties')}
            >
              <Text fontWeight="medium" fontSize="sm" color="gray.900">
                Manage Apartments
              </Text>
            </Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor="gray.200" 
              cursor="pointer" 
              _hover={{ bg: 'gray.50' }}
              onClick={() => router.push('/apartment-complex/parking')}
            >
              <Text fontWeight="medium" fontSize="sm" color="gray.900">
                Update Parking Spaces
              </Text>
            </Box>
            <Box 
              p={3} 
              cursor="pointer" 
              _hover={{ bg: 'gray.50' }}
              onClick={() => router.push('/apartment-complex/renters')}
            >
              <Text fontWeight="medium" fontSize="sm" color="gray.900">
                View All Renters
              </Text>
            </Box>
          </Box>
        </ChartCard>

        <ChartCard title="Financial Reports" isLoading={isLoading}>
          <Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor="gray.200" 
              cursor="pointer" 
              _hover={{ bg: 'gray.50' }}
              onClick={() => router.push('/apartment-complex/reports/revenue')}
            >
              <Text fontWeight="medium" fontSize="sm" color="gray.900">
                Revenue Report
              </Text>
            </Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor="gray.200" 
              cursor="pointer" 
              _hover={{ bg: 'gray.50' }}
              onClick={() => router.push('/apartment-complex/reports/parking-fees')}
            >
              <Text fontWeight="medium" fontSize="sm" color="gray.900">
                Parking Fee Analysis
              </Text>
            </Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor="gray.200" 
              cursor="pointer" 
              _hover={{ bg: 'gray.50' }}
              onClick={() => router.push('/apartment-complex/reports/tow-costs')}
            >
              <Text fontWeight="medium" fontSize="sm" color="gray.900">
                Tow Request Costs
              </Text>
            </Box>
            <Box 
              p={3} 
              cursor="pointer" 
              _hover={{ bg: 'gray.50' }}
              onClick={() => router.push('/apartment-complex/export')}
            >
              <Text fontWeight="medium" fontSize="sm" color="gray.900">
                Export Data
              </Text>
            </Box>
          </Box>
        </ChartCard>

        <ChartCard title="Maintenance & Support" isLoading={isLoading}>
          <Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor="gray.200" 
              cursor="pointer" 
              _hover={{ bg: 'gray.50' }}
              onClick={() => router.push('/apartment-complex/tow-requests/new')}
            >
              <Text fontWeight="medium" fontSize="sm" color="gray.900">
                Request Tow Service
              </Text>
            </Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor="gray.200" 
              cursor="pointer" 
              _hover={{ bg: 'gray.50' }}
              onClick={() => router.push('/support')}
            >
              <Text fontWeight="medium" fontSize="sm" color="gray.900">
                Contact Support
              </Text>
            </Box>
            <Box 
              p={3} 
              borderBottom="1px solid" 
              borderColor="gray.200" 
              cursor="pointer" 
              _hover={{ bg: 'gray.50' }}
              onClick={() => router.push('/apartment-complex/settings')}
            >
              <Text fontWeight="medium" fontSize="sm" color="gray.900">
                System Settings
              </Text>
            </Box>
            <Box 
              p={3} 
              cursor="pointer" 
              _hover={{ bg: 'gray.50' }}
              onClick={() => router.push('/apartment-complex/logs')}
            >
              <Text fontWeight="medium" fontSize="sm" color="gray.900">
                View Activity Logs
              </Text>
            </Box>
          </Box>
        </ChartCard>
      </Grid>
    </DashboardLayout>
  );
};
