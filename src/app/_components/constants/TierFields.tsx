import { Badge, HStack, IconButton, Stack, Text } from '@chakra-ui/react';
import { Edit, Trash2 } from 'lucide-react';

export const tierFields = [
  {
    fields: [
      {
        label: 'Name',
        key: 'name',
        type: 'text',
        renderValue: (value: string) => (
          <Text fontWeight="medium" fontSize="sm">
            {value}
          </Text>
        ),
      },
      {
        label: 'Description',
        key: 'description',
        type: 'text',
        renderValue: (value: string) => (
          <Text fontSize="sm" >
            {value || 'No description'}
          </Text>
        ),
      },
      {
        label: 'Price',
        key: 'price',
        type: 'text',
        renderValue: (value: number, item: any) => (
          <Text fontSize="sm">
            ${value?.toFixed(2)}
          </Text>
        ),
      },
      {
        label: 'Billing Interval',
        key: 'billingInterval',
        type: 'text',
        renderValue: (value: string) => (
          <Text fontSize="sm" textTransform="capitalize">
            {value}
          </Text>
        ),
      },
      {
        label: 'Free Tow Requests',
        key: 'freeTowRequests',
        type: 'text',
        renderValue: (value: number) => (
          <Text fontSize="sm">
            {value}
          </Text>
        ),
      },
      {
        label: 'Additional Cost',
        key: 'additionalTowCost',
        type: 'text',
        renderValue: (value: number) => (
          <Text fontSize="sm">
            ${value?.toFixed(2)}
          </Text>
        ),
      },
      {
        label: 'Features',
        key: 'features',
        type: 'text',
        renderValue: (features: string[]) => (
          <Stack direction="column" gap={1}>
            {features && features.length > 0 ? (
              features.slice(0, 2).map((feature, index) => (
                <Text key={index} fontSize="xs">
                  • {feature}
                </Text>
              ))
            ) : (
              <Text fontSize="xs">
                No features
              </Text>
            )}
            {features && features.length > 2 && (
              <Text fontSize="xs" color="blue.500">
                +{features.length - 2} more
              </Text>
            )}
          </Stack>
        ),
      },
      {
        label: 'Status',
        key: 'isActive',
        type: 'text',
        renderValue: (value: boolean) => (
          <Badge
            colorScheme={value ? 'green' : 'red'}
            variant="subtle"
            fontSize="xs"
          >
            {value ? 'Active' : 'Inactive'}
          </Badge>
        ),
      },
      {
        label: 'Actions',
        key: 'action',
        type: 'action',
        action: (item: any, mainData: any, onEdit?: (tier: any) => void, onDelete?: (tierId: string) => void) => {
          if (!onEdit || !onDelete) return null;
          return (
            <HStack gap={2}>
              <IconButton
                aria-label="Edit tier"

                size="sm"
                variant="ghost"
                colorScheme="blue"
                onClick={() => onEdit(item)}
              >
                <Edit size={14} />
              </IconButton>
              <IconButton
                aria-label="Delete tier"
                
                size="sm"
                variant="ghost"
                colorScheme="red"
                onClick={() => onDelete(item.id)}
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

