import { Box, Flex, HStack, Spinner, Stack, Text, VStack, Wrap, useBreakpointValue } from '@chakra-ui/react';
import { Filter, Search } from 'lucide-react';
import { Radio, RadioGroup } from '@/components/ui/radio';
import React, { useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { convertUserType } from '../constants/TableFields';
import dynamic from 'next/dynamic';
import { useColorModeValue } from '@/components/ui/color-mode';
import { useDebounce } from '@/app/_utils/useDebounced';
import { useGlobalProvider } from '@/app/_context/GlobalContext';
import { useSelf } from '@/app/_hooks/useSelf';

// Dynamic imports for better performance
const ButtonComponent = dynamic(() => import('@/components/Buttons/Button'), {
  loading: () => <Box h="40px" w="100px" bg="gray.200" borderRadius="md" />,
  ssr: false,
});

const InputComponent = dynamic(() => import('@/components/Inputs/CustomInputField'), {
  loading: () => <Box h="40px" w="200px" bg="gray.100" borderRadius="md" />,
  ssr: false,
});

const SelectUserType = dynamic(() => import('../Shared/SelectForMainFilter'), {
  loading: () => <Box h="40px" w="150px" bg="gray.100" borderRadius="md" />,
  ssr: false,
});

// Define the shape of the filter state
export interface UserFilters {
  isVerified: any;
  isSuspended: any;
  isArchived: any;
  userType: any;
}

// Define the props for the UserFilter component
interface UserFilterProps {
  onFilterChange?: any;
  setSearch: any;
  search: string;
}

const StatusesFilter = ({ filters, handleFilterChange }: { filters: UserFilters; handleFilterChange: any }) => {
  // Theme colors
  const textColor = useColorModeValue('gray.600', 'gray.400');
  const cardBg = useColorModeValue('white', 'gray.800');
  const cardBorder = useColorModeValue('gray.200', 'gray.700');
  const radioBg = useColorModeValue('gray.50', 'gray.700');

  return (
    <Box bg={cardBg} borderWidth="1px" borderColor={cardBorder} borderRadius="lg" p={4} mt={4}>
      <Wrap gap={6} justify={{ base: 'center', md: 'space-between' }} align="flex-start">
        {/* isVerified Filter */}
        <Stack textAlign={{ md: 'center', base: 'left' }} minW={{ base: '200px', sm: '250px' }}>
          <Text mb={3} fontSize={{ base: 'xs', sm: 'sm' }} fontWeight="semibold" color={textColor} px={{ md: 2, base: 0 }}>
            Account Verification
          </Text>
          <RadioGroup
            colorPalette={'blue'}
            onChange={(event: any) => handleFilterChange('isVerified', event)}
            value={filters.isVerified}
          >
            <Stack
              direction={{ base: 'column', sm: 'row' }}
              gap={{ base: 1, sm: 4 }}
              align={{ md: 'center', base: 'flex-start' }}
            >
              <Radio value="all">All</Radio>
              <Radio value="true">Verified</Radio>
              <Radio value="false">Unverified</Radio>
            </Stack>
          </RadioGroup>
        </Stack>

        {/* isSuspended Filter */}
        <Stack textAlign={{ md: 'center', base: 'left' }} minW={{ base: '200px', sm: '250px' }}>
          <Text mb={3} fontSize={{ base: 'xs', sm: 'sm' }} fontWeight="semibold" color={textColor} px={{ md: 2, base: 0 }}>
            Account Status
          </Text>
          <RadioGroup
            colorPalette={'blue'}
            onChange={(event: any) => handleFilterChange('isSuspended', event)}
            value={filters.isSuspended}
          >
            <Stack
              direction={{ base: 'column', sm: 'row' }}
              gap={{ base: 1, sm: 4 }}
              align={{ md: 'center', base: 'flex-start' }}
            >
              <Radio value="all">All</Radio>
              <Radio value="true">Suspended</Radio>
              <Radio value="false">Active</Radio>
            </Stack>
          </RadioGroup>
        </Stack>

        {/* isArchived Filter */}
        <Stack textAlign={{ md: 'center', base: 'left' }} minW={{ base: '200px', sm: '250px' }}>
          <Text mb={3} fontSize={{ base: 'xs', sm: 'sm' }} fontWeight="semibold" color={textColor} px={{ md: 2, base: 0 }}>
            Data Archival
          </Text>
          <RadioGroup
            colorPalette={'blue'}
            onChange={(event: any) => handleFilterChange('isArchived', event)}
            value={filters.isArchived}
          >
            <Stack
              direction={{ base: 'column', sm: 'row' }}
              gap={{ base: 1, sm: 4 }}
              align={{ md: 'center', base: 'flex-start' }}
            >
              <Radio value="all">All</Radio>
              <Radio value="true">Archived</Radio>
              <Radio value="false">Not Archived</Radio>
            </Stack>
          </RadioGroup>
        </Stack>
      </Wrap>
    </Box>
  );
};

// const UserFilter: React.FC<UserFilterProps> = ({ onFilterChange, setSearch, search }) => {
//   const isMobile = useBreakpointValue({ base: true, md: false });
//   const [internalSearch, setInternalSearch] = useState(search);
//   const { globalSearch, setGlobalSearch } = useGlobalProvider();

//   const [filters, setFilters] = useState<UserFilters>({
//     isVerified: 'all',
//     isSuspended: 'all',
//     isArchived: 'all',
//     userType: {value: 'apartment-complex-owner',label: 'Apartment Complex Owner', _id: 'apartment-complex-owner'},
//   });

//   const [showFilters, setShowFilters] = useState(false);

//   const handleFilterChange = (field: keyof UserFilters, event: any) => {
//     const newFilters: UserFilters = { ...filters, [field]: event?.target.value };
//     setFilters(newFilters);

//     const updatedFilters = Object.keys(newFilters).reduce((acc, key) => {
//       const filterValue = newFilters[key as keyof UserFilters];
//       if (filterValue !== 'all') {
//         acc[key] = filterValue === 'true';
//       }
//       return acc;
//     }, {} as Record<string, boolean>);

//     onFilterChange(updatedFilters);
//   };

//   const handleUserTypeChange = (e: any) => {
//     onFilterChange((prev: any) => ({
//       ...prev,
//       userType: e.value,
//     }));
//   };

//   const debouncedSearch = useDebounce(internalSearch, 500);
//   const { setParam, removeParam } = useSearchParamsUpdate();
//   const handleSearchChange = (value: string) => {
//     if (!value) {
//       removeParam('search');
//     } else {
//       setParam('search', value);
//     }
//     setGlobalSearch(value);
//     setSearch(value);
//   };

//   // useEffect(() => {
//   //   handleSearchChange(debouncedSearch);
//   // }, [debouncedSearch]);
//   return (
//     <Stack shadow={{ md: 'sm', base: 'xs' }} p={4} borderWidth="1px" borderRadius="lg">
//       <HStack alignItems={'flex-end'}>
//         <InputComponent
//           //
//           label={'Search for anything like name, email, phone number etc.'}
//           type={'search'}
//           placeholder={'Search for anything like name, email, phone number etc.'}
//           required
//           value={search}
//           onChange={(e) => {
//             setInternalSearch(e.target.value);
//           }}
//           startElement={<FaSearch />}
//         />
//         <Box minW="300px">
//           <SelectUserType
//             defaultValue={filters.userType}
//             onChange={(e: any) => {
//               handleUserTypeChange(e);
//             }}
//           />
//         </Box>

//         <ButtonComponent bg="blue.600" onClick={() => handleSearchChange(internalSearch)}>
//           {'Apply Filters'}
//         </ButtonComponent>
//         <ButtonComponent bg="red.600" onClick={() => setShowFilters((prev) => !prev)}>
//           <FaFilter />
//           {!isMobile && (showFilters ? 'Hide Filters' : 'Show Filters')}
//         </ButtonComponent>
//       </HStack>
//       {showFilters && <StatusesFilter filters={filters} handleFilterChange={handleFilterChange} />}
//       <Box mb={4} />
//     </Stack>
//   );
// };

function UserFilter({ onFilterChange, setSearch, search }: UserFilterProps) {
  const isMobile = useBreakpointValue({ base: true, md: false });

  const searchParams = useSearchParams();
  const router = useRouter();
  const { setGlobalSearch } = useGlobalProvider();

  // Theme colors
  const textColor = useColorModeValue('gray.600', 'gray.400');
  const cardBg = useColorModeValue('white', 'gray.800');
  const cardBorder = useColorModeValue('gray.200', 'gray.700');
  const shadowColor = useColorModeValue('sm', 'dark-lg');

  // Initialize from search params or fallback
  const [filters, setFilters] = useState<UserFilters>({
    isVerified: searchParams.get('isVerified') ?? 'all',
    isSuspended: searchParams.get('isSuspended') ?? 'all',
    isArchived: searchParams.get('isArchived') ?? 'all',
    userType: {
      value: searchParams.get('userType') ?? 'apartment-complex-owner',
      label: convertUserType(searchParams.get('userType') ?? 'apartment-complex-owner'),
      _id: searchParams.get('userType') ?? 'apartment-complex-owner',
    },
  });

  const [internalSearch, setInternalSearch] = useState(searchParams.get('search') ?? search ?? '');
  const [showFilters, setShowFilters] = useState(false);

  const debouncedSearch = useDebounce(internalSearch, 500);
  const pathname = usePathname();

  const setParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (value && value !== 'all') {
      params.set(key, value);
    } else {
      params.delete(key);
    }

    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState({}, '', newUrl);
  };
  const handleFilterChange = (field: keyof UserFilters, value: string | any) => {
    const newFilters = { ...filters, [field]: value } as UserFilters;
    setFilters(newFilters);

    // For URL, only store primitives (not whole objects)
    if (typeof value === 'string') {
      setParam(field, value);
    }

    if (value?._id) {
      setParam(field, value._id);
    }

    // Convert string "true"/"false" into booleans for backend
    const updatedFilters = Object.keys(newFilters).reduce((acc, key) => {
      const filterValue = newFilters[key as keyof UserFilters];
      if (typeof filterValue === 'string' && filterValue !== 'all') {
        acc[key] = filterValue === 'true';
      }
      if (typeof filterValue === 'object') {
        acc[key] = filterValue.value;
      }
      return acc;
    }, {} as Record<string, boolean | string>);

    onFilterChange(updatedFilters);
  };

  const handleUserTypeChange = (e: any) => {
    handleFilterChange('userType', e);
  };

  const handleSearchChange = (value: string) => {
    setInternalSearch(value);
    setParam('search', value);
    setGlobalSearch(value);
    setSearch(value);
  };

  useEffect(() => {
    handleSearchChange(debouncedSearch);
  }, [debouncedSearch]);

  return (
    <Stack
      shadow={shadowColor}
      p={{ base: 3, md: 4 }}
      borderWidth="1px"
      borderColor={cardBorder}
      borderRadius="lg"
      bg={cardBg}
    >
      {/* Main Filter Controls */}
      <Flex
        direction={{ base: 'column', lg: 'row' }}
        gap={{ base: 3, lg: 4 }}
        align={{ base: 'stretch', lg: 'flex-end' }}
        wrap="wrap"
      >
        {/* Search Input */}
        <Box flex="1" minW={{ base: '100%', sm: '300px' }}>
          <InputComponent
            label="Search for anything like name, email, phone number etc."
            type="search"
            placeholder="Search for anything like name, email, phone number etc."
            value={internalSearch}
            onChange={(e) => setInternalSearch(e.target.value)}
            startElement={<Search size={16} />}
          />
        </Box>

        {/* User Type Selector */}
        <Box minW={{ base: '100%', sm: '250px', md: '300px' }}>
          <SelectUserType defaultValue={filters.userType} onChange={handleUserTypeChange} />
        </Box>

        {/* Action Buttons */}
        <Flex
          direction={{ base: 'row', sm: 'row' }}
          gap={2}
          justify={{ base: 'space-between', sm: 'flex-end' }}
          w={{ base: '100%', sm: 'auto' }}
        >
          <ButtonComponent
            bg="blue.600"
            onClick={() => handleSearchChange(internalSearch)}
            size={{ base: 'sm', md: 'md' }}
            w={{ base: 'auto', sm: 'auto' }}
            flex="1"
            variant="secondary"
          >
            Apply Filters
          </ButtonComponent>

          <ButtonComponent
            bg="red.600"
            onClick={() => setShowFilters((prev) => !prev)}
            size={{ base: 'sm', md: 'md' }}
            w={{ base: 'auto', sm: 'auto' }}
            flex="1"
          >
            <Filter size={16} />
            {!isMobile && (showFilters ? 'Hide Filters' : 'Show Filters')}
          </ButtonComponent>
        </Flex>
      </Flex>

      {/* Advanced Filters */}
      {showFilters && (
        <StatusesFilter
          filters={filters}
          handleFilterChange={(field: any, e: any) => handleFilterChange(field, e.target.value)}
        />
      )}

      <Box mb={4} />
    </Stack>
  );
}
export const ApartmentComplexFilter: React.FC<Omit<UserFilterProps, ''>> = ({ setSearch, search, onFilterChange }) => {
  const { self } = useSelf();

  // Theme colors
  const textColor = useColorModeValue('gray.600', 'gray.400');
  const cardBg = useColorModeValue('white', 'gray.800');
  const cardBorder = useColorModeValue('gray.200', 'gray.700');
  const shadowColor = useColorModeValue('sm', 'dark-lg');

  const [filters, setFilters] = useState<any>({
    allowApartments: 'all',
  });

  const handleFilterChange = (field: any, event: any) => {
    const newFilters = { ...filters, [field]: event?.target.value };
    setFilters(newFilters);
    if (newFilters?.allowApartments === 'all') delete newFilters.allowApartments;
    onFilterChange(newFilters);
  };

  return (
    <Stack
      shadow={shadowColor}
      p={{ base: 3, md: 4 }}
      borderWidth="1px"
      borderColor={cardBorder}
      borderRadius="lg"
      bg={cardBg}
    >
      <InputComponent
        label="Search for apartment complex by name and licenses."
        type="search"
        placeholder="Search for apartment complex by name and licenses."
        required
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        startElement={<Search size={16} />}
      />

      <Box bg={cardBg} borderWidth="1px" borderColor={cardBorder} borderRadius="md" p={4} mt={3}>
        <Text mb={3} fontSize={{ base: 'xs', sm: 'sm' }} fontWeight="semibold" color={textColor} px={2}>
          Allow Apartments
        </Text>
        <RadioGroup
          colorPalette="blue"
          onChange={(event: any) => handleFilterChange('allowApartments', event)}
          value={filters.allowApartments}
        >
          <Stack
            direction={{ base: 'column', sm: 'row' }}
            gap={{ base: 1, sm: 4 }}
            align={{ md: 'center', base: 'flex-start' }}
          >
            <Radio value="all">Skip</Radio>
            <Radio value="on">Yes</Radio>
            <Radio value="off">No</Radio>
          </Stack>
        </RadioGroup>
      </Box>
      <Box mb={4} />
    </Stack>
  );
};

export function BookingFilter({ setSearch, search }: UserFilterProps) {
  const isMobile = useBreakpointValue({ base: true, md: false });

  // Theme colors
  const textColor = useColorModeValue('gray.600', 'gray.400');
  const cardBg = useColorModeValue('white', 'gray.800');
  const cardBorder = useColorModeValue('gray.200', 'gray.700');
  const shadowColor = useColorModeValue('sm', 'dark-lg');

  const searchParams = useSearchParams();
  const { setGlobalSearch } = useGlobalProvider();

  // Initialize from search params or fallback
  const [internalSearch, setInternalSearch] = useState(searchParams.get('search') ?? search ?? '');

  const debouncedSearch = useDebounce(internalSearch, 500);

  const setParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (value && value !== 'all') {
      params.set(key, value);
    } else {
      params.delete(key);
    }

    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState({}, '', newUrl);
  };

  const handleSearchChange = (value: string) => {
    setInternalSearch(value);
    setParam('search', value);
    setGlobalSearch(value);
    setSearch(value);
  };

  useEffect(() => {
    handleSearchChange(debouncedSearch);
  }, [debouncedSearch]);

  return (
    <Stack
      shadow={shadowColor}
      p={{ base: 3, md: 4 }}
      borderWidth="1px"
      borderColor={cardBorder}
      borderRadius="lg"
      bg={cardBg}
    >
      <Flex direction={{ base: 'column', sm: 'row' }} gap={{ base: 3, sm: 4 }} align={{ base: 'stretch', sm: 'flex-end' }}>
        <Box flex="1" minW={{ base: '100%', sm: '300px' }}>
          <InputComponent
            label="Search for something."
            type="search"
            placeholder="Search for something"
            value={internalSearch}
            onChange={(e) => setInternalSearch(e.target.value)}
            startElement={<Search size={16} />}
          />
        </Box>

        {/* Optional: Add action buttons here if needed */}
        {/* <ButtonComponent bg="blue.600" onClick={() => handleSearchChange(internalSearch)}>
          Apply Filters
        </ButtonComponent> */}
      </Flex>

      <Box mb={4} />
    </Stack>
  );
}

export default UserFilter;
