'use client';

import * as notificationService from '@/app/_services/notification.service';

import {
  Badge,
  Box,
  Button,
  Flex,
  HStack,
  Input,
  Text,
  VStack,
  useDisclosure,
} from '@chakra-ui/react';
import DialogComponent, { MainFooter } from '@/components/Modal/DialogComponent';
import { Fragment, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { CustomTable } from './Table';
import InputComponent from '@/components/Inputs/CustomInputField';
import { SimpleSelect } from '@/components/Inputs/SelectInput';
import { call } from '@/app/_services';
import { useSelf } from '@/app/_hooks/useSelf';

interface Notification {
  _id: string;
  type: string;
  category: string;
  title: string;
  message: string;
  data?: any;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
  priority: string;
  source: string;
  link?: string;
}

const notificationFields = () => [
  {
    fields: [
      { 
        label: 'ID', 
        key: '_id', 
        type: 'text',
        renderValue: (value: string) => value.slice(-6)
      },
      { 
        label: 'Title', 
        key: 'title', 
        type: 'text',
        renderValue: (value: string) => (
          <Text fontSize="sm" fontWeight="medium">
            {value}
          </Text>
        )
      },
      { 
        label: 'Message', 
        key: 'message', 
        type: 'text',
        renderValue: (value: string) => (
          <Text fontSize="sm">
            {value}
          </Text>
        )
      },
      { 
        label: 'Category', 
        key: 'category', 
        type: 'text',
        renderValue: (value: string) => (
          <Badge colorPalette="blue" size="sm">
            {value?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
          </Badge>
        )
      },
      { 
        label: 'Priority', 
        key: 'priority', 
        type: 'text',
        renderValue: (value: string) => {
          const colorScheme = value === 'urgent' ? 'red' : value === 'high' ? 'orange' : value === 'medium' ? 'blue' : 'gray';
          return (
            <Badge colorPalette={colorScheme} size="sm">
              {value?.charAt(0).toUpperCase() + value?.slice(1)}
            </Badge>
          );
        }
      },
      { 
        label: 'Status', 
        key: 'isRead', 
        type: 'text',
        renderValue: (value: boolean) => (
          <Badge colorPalette={value ? 'green' : 'red'} size="sm">
            {value ? 'Read' : 'Unread'}
          </Badge>
        )
      },
      { 
        label: 'Date', 
        key: 'createdAt', 
        type: 'text',
        renderValue: (value: string) => new Date(value).toLocaleString()
      },
      {
        label: 'Action',
        key: '_id',
        type: 'text',
        renderValue: () => '',
        action: (data: any) => {
          return (
            <HStack gap={2}>
              <Text fontSize="xs" color="gray.500">
                View Details
              </Text>
            </HStack>
          );
        },
      },
    ],
  },
];

export default function NotificationManager() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('');
  const [status, setStatus] = useState('');
  const { self } = useSelf();
  const { open: isOpen, onOpen, onClose } = useDisclosure();
  const queryClient = useQueryClient();

  const handlePageChange = (page: number) => setPage(page);
  const handleLimitChange = (limit: number) => setLimit(limit);

  const {
    data: dataFromAPI,
    isLoading,
    refetch,
    error,
  } = useQuery({
    queryKey: ['notifications', page, limit, category, priority, status, searchQuery],
    queryFn: async () => {
      return notificationService.getNotifications({
        page,
        limit,
        category: category || undefined,
        priority: priority || undefined,
        isRead: status === 'read' ? true : status === 'unread' ? false : undefined,
        search: searchQuery || undefined,
      });
    },
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      return notificationService.markAsRead(notificationId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      return notificationService.markAllAsRead();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      return notificationService.deleteNotification(notificationId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const filterOptions = {
    categories: [
      { value: '', label: 'All Categories' },
      { value: 'tow_request', label: 'Tow Request' },
      { value: 'chat', label: 'Chat' },
      { value: 'parking', label: 'Parking' },
      { value: 'apartment', label: 'Apartment' },
      { value: 'user_management', label: 'User Management' },
      { value: 'system', label: 'System' },
      { value: 'security', label: 'Security' },
      { value: 'general', label: 'General' },
    ],
    priorities: [
      { value: '', label: 'All Priorities' },
      { value: 'low', label: 'Low' },
      { value: 'medium', label: 'Medium' },
      { value: 'high', label: 'High' },
      { value: 'urgent', label: 'Urgent' },
    ],
    statuses: [
      { value: '', label: 'All Statuses' },
      { value: 'read', label: 'Read' },
      { value: 'unread', label: 'Unread' },
    ],
  };

  const filters = () => (
    <Box p={4} bg="gray.50" borderRadius="md" mb={4}>
      <Flex wrap="wrap" gap={4}>
        <Box minW="200px">
          <Text mb={2} fontSize="sm" fontWeight="medium">
            Search
          </Text>
          <InputComponent
            label="Search notifications..." 
            placeholder="Search notifications..."
            value={searchQuery}
            onChange={(e:any) => setSearchQuery(e.target.value)}
          />
        </Box>
        <Box minW="150px">
          <Text mb={2} fontSize="sm" fontWeight="medium">
            Category
          </Text>
          <SimpleSelect
            options={filterOptions.categories}
            onChange={(option: any) => setCategory(option.value)}
            defaultValue={{ value: category, label: filterOptions.categories.find(c => c.value === category)?.label || 'All Categories' }}
          />
        </Box>
        <Box minW="150px">
          <Text mb={2} fontSize="sm" fontWeight="medium">
            Priority
          </Text>
          <SimpleSelect
            options={filterOptions.priorities}
            onChange={(option: any) => setPriority(option.value)}
            defaultValue={{ value: priority, label: filterOptions.priorities.find(p => p.value === priority)?.label || 'All Priorities' }}
          />
        </Box>
        <Box minW="150px">
          <Text mb={2} fontSize="sm" fontWeight="medium">
            Status
          </Text>
          <SimpleSelect
            options={filterOptions.statuses}
            onChange={(option: any) => setStatus(option.value)}
            defaultValue={{ value: status, label: filterOptions.statuses.find(s => s.value === status)?.label || 'All Statuses' }}
          />
        </Box>
        <Box>
          <Text mb={2} fontSize="sm" fontWeight="medium">
            Actions
          </Text>
          <HStack>
            <Button size="sm" onClick={() => {
              setSearchQuery('');
              setCategory('');
              setPriority('');
              setStatus('');
              setPage(1);
            }}>
              Clear Filters
            </Button>
            <Button size="sm" colorPalette="blue" onClick={() => refetch()}>
              Refresh
            </Button>
            <Button size="sm" colorPalette="green" onClick={() => markAllAsReadMutation.mutate()}>
              Mark All Read
            </Button>
            <Button size="sm" colorPalette="purple" onClick={onOpen}>
              Settings
            </Button>
          </HStack>
        </Box>
      </Flex>
    </Box>
  );

  if (error) {
    return (
      <Box p={4} bg="red.50" borderRadius="md" border="1px solid" borderColor="red.200">
        <HStack>
          <Text color="red.600" fontWeight="bold">Error loading notifications!</Text>
          <Text color="red.600">There was an error loading the notifications. Please try again.</Text>
        </HStack>
      </Box>
    );
  }

  return (
    <Fragment>
      <CustomTable
        tableId="notification-manager-table"
        resizable={true}
        fields={notificationFields()[0].fields}
        items={(dataFromAPI as any)?.results ?? []}
        page={page}
        pageSize={limit}
        count={(dataFromAPI as any)?.totalResults || 0}
        onPageChange={handlePageChange}
        isLoading={isLoading}
        onPageSizeChange={handleLimitChange}
        filters={filters}
        header="Notifications"
        subHeader="Manage your notifications and stay updated"
      />

      {/* Settings Modal */}
      <DialogComponent isOpen={isOpen} onOpenChange={onClose} title="Notification Settings" size="lg">
        <VStack gap={4} align="stretch">
          <Text fontSize="lg" fontWeight="semibold">
            Notification Preferences
          </Text>
          <Text color="gray.600">
            Configure your notification preferences here. This feature will be implemented in future updates.
          </Text>
        </VStack>

        <MainFooter mt={6}>
          <HStack gap={3}>
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button colorPalette="blue" onClick={onClose}>
              Save Settings
            </Button>
          </HStack>
        </MainFooter>
      </DialogComponent>
    </Fragment>
  );
}