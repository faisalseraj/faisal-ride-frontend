import { Badge, Box, HStack, Text } from '@chakra-ui/react';
import { Button } from '@/components/ui/button';

import { Tooltip } from '@/components/ui/tooltip';
import { format } from 'date-fns';
import { toaster } from '@/components/ui/toaster';

const toShortId = (mongoId: string) => {
  const shortId = parseInt(mongoId?.toString()?.slice(-6), 16)?.toString(36);

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(mongoId);
    toaster.create({
      title: 'Success',
      description: `${mongoId} - Copied to clipboard`,
      type: 'success',
      duration: 10000,
    });
  };

  return (
    <Tooltip content={`Click to copy this ID: ${mongoId}`}>
      <span onClick={handleCopyToClipboard} style={{ cursor: 'pointer' }}>
        {shortId}
      </span>
    </Tooltip>
  );
};

const formatUsDate = (date: string) => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
  }).format(new Date(date));
};

const getEventTypeColor = (eventType: string) => {
  switch (eventType) {
    case 'admin': return 'red';
    case 'apartment-complex-owner': return 'purple';
    case 'apartment-complex-manager': return 'blue';
    case 'apartment-complex-employee': return 'cyan';
    case 'tow-company-owner': return 'orange';
    case 'tow-company-manager': return 'yellow';
    case 'tow-company-employee': return 'green';
    case 'renter': return 'teal';
    case 'external': return 'gray';
    default: return 'gray';
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'LOGIN_SUCCESS': return 'green';
    case 'INCORRECT_PASSWORD_OR_EMAIL': return 'red';
    case 'INCORRECT_OTP': return 'red';
    case 'NA': return 'gray';
    default: return 'gray';
  }
};

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'urgent': return 'red';
    case 'high': return 'orange';
    case 'medium': return 'blue';
    case 'low': return 'gray';
    default: return 'gray';
  }
};

const getCategoryColor = (category: string) => {
  switch (category) {
    case 'tow_request': return 'purple';
    case 'chat': return 'green';
    case 'parking': return 'blue';
    case 'apartment': return 'yellow';
    case 'user_management': return 'pink';
    case 'system': return 'cyan';
    case 'security': return 'red';
    case 'general': return 'gray';
    default: return 'gray';
  }
};

export const enhancedLogFields = () => [
  {
    fields: [
      { 
        label: 'ID', 
        key: 'id', 
        type: 'text', 
        renderValue: toShortId 
      },
      { 
        label: 'User', 
        key: 'user.fullName', 
        type: 'text',
        renderValue: (value: any, _: any, item: any) => {
          return item.user?.fullName || item.name || 'N/A';
        }
      },
      { 
        label: 'Event', 
        key: 'event', 
        type: 'text',
        renderValue: (value: string) => (
          <Text fontSize="sm" fontWeight="medium" >
            {value}
          </Text>
        )
      },
      { 
        label: 'Event Type', 
        key: 'eventType', 
        type: 'text',
        renderValue: (value: string) => (
          <Badge colorPalette={getEventTypeColor(value)} size="sm">
            {value?.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
          </Badge>
        )
      },
      { 
        label: 'Event Enum', 
        key: 'eventEnum', 
        type: 'text',
        renderValue: (value: string) => (
          <Badge 
            colorPalette="purple" 
            size="sm"
            fontWeight="bold"
            textTransform="uppercase"
          >
            {value || 'N/A'}
          </Badge>
        )
      },
      { 
        label: 'Status', 
        key: 'status', 
        type: 'text',
        renderValue: (value: string) => (
          <Badge colorPalette={getStatusColor(value || 'NA')} size="sm">
            {value || 'NA'}
          </Badge>
        )
      },
      { 
        label: 'Priority', 
        key: 'metadata.priority', 
        type: 'text',
        renderValue: (value: string) => value ? (
          <Badge colorPalette={getPriorityColor(value)} size="sm">
            {value}
          </Badge>
        ) : null
      },
      { 
        label: 'Category', 
        key: 'metadata.category', 
        type: 'text',
        renderValue: (value: string) => value ? (
          <Badge colorPalette={getCategoryColor(value)} size="sm">
            {value}
          </Badge>
        ) : null
      },
      { 
        label: 'Country', 
        key: 'country', 
        type: 'text' 
      },
      { 
        label: 'IP Address', 
        key: 'ipAddress', 
        type: 'text',
        renderValue: (value: string) => value || 'N/A'
      },
      { 
        label: 'Date', 
        key: 'createdAt', 
        type: 'text', 
        renderValue: formatUsDate 
      },

    ],
  },
];

export const logStatisticsFields = () => [
  {
    fields: [
      { 
        label: 'Metric', 
        key: 'metric', 
        type: 'text' 
      },
      { 
        label: 'Value', 
        key: 'value', 
        type: 'text',
        renderValue: (value: any) => (
          <Text fontWeight="bold" fontSize="lg">
            {value}
          </Text>
        )
      },
      { 
        label: 'Change', 
        key: 'change', 
        type: 'text',
        renderValue: (value: any) => (
          <Badge colorPalette={value > 0 ? 'green' : value < 0 ? 'red' : 'gray'} size="sm">
            {value > 0 ? '+' : ''}{value}%
          </Badge>
        )
      },
    ],
  },
];
