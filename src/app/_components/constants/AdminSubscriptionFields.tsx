import { Badge, HStack, IconButton, Text, VStack } from '@chakra-ui/react';
import { Calendar, CreditCard, Edit, MoreVertical, Trash2, X } from 'lucide-react';

import { ITier } from '@/app/_services/tiers.service';

export const adminSubscriptionFields = [
  {
    fields: [
      {
        label: 'Company',
        key: 'companyId',
        type: 'text',
        renderValue: (value: any) => (
          <VStack align="start" gap={1}>
            <Text fontWeight="semibold" fontSize="sm">
              {value?.company?.companyName || value?.towCompany?.companyName || `${value?.firstName} ${value?.lastName}`}
            </Text>
            <Text fontSize="xs" color="gray.500">
              {value?.email}
            </Text>
            <Text fontSize="xs" color="gray.500">
              {value?.userType?.replace('-', ' ').toUpperCase()}
            </Text>
          </VStack>
        ),
      },
      {
        label: 'Tier',
        key: 'tierId',
        type: 'text',
        renderValue: (value: ITier) => {

          return (
            <VStack align="start" gap={1}>
              <Text fontWeight="semibold" fontSize="sm">
                {value?.name}
              </Text>
              <Text fontSize="xs" color="gray.500">
                ${value?.price}/{value?.billingInterval}
              </Text>
            </VStack>
          );
        },
      },
      {
        label: 'Status',
        key: 'status',
        type: 'text',
        renderValue: (value: string) => {
          const getStatusColor = (status: string) => {
            switch (status) {
              case 'active':
                return 'green';
              case 'expired':
                return 'red';
              case 'canceled':
                return 'orange';
              case 'past_due':
                return 'orange';
              case 'incomplete':
                return 'yellow';
              default:
                return 'gray';
            }
          };

          return (
            <Badge colorPalette={getStatusColor(value)} variant="subtle">
              {value.toUpperCase()}
            </Badge>
          );
        },
      },
      {
        label: 'Start Date',
        key: 'startDate',
        type: 'date',
        renderValue: (value: string) => (
          <HStack gap={1}>
            <Calendar size={14} />
            <Text fontSize="sm">
              {new Date(value).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </Text>
          </HStack>
        ),
      },
      {
        label: 'End Date',
        key: 'endDate',
        type: 'date',
        renderValue: (value: string) => (
          <HStack gap={1}>
            <Calendar size={14} />
            <Text fontSize="sm">
              {new Date(value).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </Text>
          </HStack>
        ),
      },
      {
        label: 'Auto Renew',
        key: 'autoRenew',
        type: 'boolean',
        renderValue: (value: boolean) => (
          <Badge colorPalette={value ? 'green' : 'gray'} variant="subtle">
            {value ? 'Yes' : 'No'}
          </Badge>
        ),
      },
      {
        label: 'Payment Method',
        key: 'paymentMethod',
        type: 'text',
        renderValue: (value: string) => (
          <HStack gap={1}>
            <CreditCard size={14} />
            <Text fontSize="sm">{value || 'Not set'}</Text>
          </HStack>
        ),
      },
      {
        label: 'Stripe',
        key: 'stripeSubscriptionId',
        type: 'text',
        renderValue: (value: string, row: any) => (
          <VStack align="start" gap={1}>
            <Badge colorPalette={value ? 'blue' : 'gray'} variant="subtle" fontSize="xs">
              {value ? 'STRIPE' : 'MANUAL'}
            </Badge>
            {value && (
              <Text fontSize="xs" color="gray.500" fontFamily="mono">
                {value.substring(0, 12)}...
              </Text>
            )}
          </VStack>
        ),
      },
      {
        label: 'Created',
        key: 'createdAt',
        type: 'date',
        renderValue: (value: string) => (
          <Text fontSize="sm">
            {new Date(value).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })}
          </Text>
        ),
      },
      {
        label: 'Actions',
        key: 'action',
        type: 'action',
        action: (
          item: any,
          mainData: any,
          onDelete?: (subscriptionId: string) => void,
          onEdit?: (subscriptionId: string) => void,
          onCancel?: (subscriptionId: string) => void
        ) => {
          if (!onDelete) return null;
          return (
            <HStack gap={1}>
              {/* <IconButton
                aria-label="Edit subscription"
                size="sm"
                variant="ghost"
                colorPalette="blue"
                onClick={() => {
                  if (onEdit) {
                    onEdit(item._id);
                  }
                }}
              >
                <Edit size={14} />
              </IconButton> */}
              {item.status === 'active' && onCancel && (
                <IconButton
                  aria-label="Cancel subscription"
                  size="sm"
                  variant="ghost"
                  colorPalette="orange"
                  onClick={() => onCancel(item._id)}
                >
                  <X size={14} />
                </IconButton>
              )}
              <IconButton
                aria-label="Delete subscription"
                size="sm"
                variant="ghost"
                colorPalette="red"
                onClick={() => onDelete(item._id)}
              >
                <Trash2 size={14} />
              </IconButton>
            </HStack>
          );
        },
      },
    ],
  },
];
