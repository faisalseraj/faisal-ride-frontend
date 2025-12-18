import { Badge, Box, HStack, Text } from '@chakra-ui/react';

import { EmailView } from '../Shared/EmailView';
import { IUserType } from '@/app/_types';
import { Mail } from 'lucide-react';
import { Phone } from 'lucide-react';
import { ResendVerificationLink } from '../Shared/ResendVerificationLink';
import { Tooltip } from '@/components/ui/tooltip';
import { UpdateUserStatus } from '../Shared/UpdateUserStatus';
import { format } from 'date-fns';
import { formatUSPhoneNumber } from '@/app/_utils/phone';
// Keep statusConfig import as it's still exported from TowRequestsTable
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

const capitalize = (value: string) => {
  return value.charAt(0).toUpperCase() + value.slice(1);
};

export const convertUserType = (value: string) => {
  return value.split('-').map(capitalize).join(' ');
};
export const userCommonFields = [
  {
    label: 'Is Email verified',
    key: 'isVerified',
    type: 'text',
    renderValue: (value: string) => null,
    action: (data: any) => <ResendVerificationLink userId={data?._id} isVerified={data?.isVerified} />,
  },
  {
    label: 'Is Suspended',
    key: 'isSuspended',
    type: 'text',
    renderValue: (value: string) =>
      value ? (
        <Text as="span" color="green.600">
          Yes
        </Text>
      ) : (
        <Text as="span" color="red.600">
          No
        </Text>
      ),

    action: (data: any, mainData: any) => {
      if (!data?._id) {
        data._id = data.id;
      }
      return (
        <UpdateUserStatus
          data={data}
          mainData={mainData}
          userId={data?._id}
          reasonField="suspendReason"
          toUpdate={{ isSuspended: !data?.isSuspended }}
        />
      );
    },
  },
  {
    label: 'Is Archived',
    key: 'isArchived',
    type: 'text',
    renderValue: (value: string) =>
      value ? (
        <Text as="span" color="green.600">
          Yes
        </Text>
      ) : (
        <Text as="span" color="red.600">
          No
        </Text>
      ),

    action: (data: any, mainData: any) => {
      if (!data?._id) {
        data._id = data.id;
      }

      return (
        <UpdateUserStatus
          reasonField="archiveReason"
          data={data}
          mainData={mainData}
          userId={data?._id}
          toUpdate={{ isArchived: !data?.isArchived }}
        />
      );
    },
  },
];



export const Admins = [
  {
    fields: [
      {
        label: 'id',
        key: 'id',
        type: 'text',
        renderValue: toShortId,
      },
      { label: 'Name', key: 'fullName', type: 'text' },
      { label: 'Email', key: 'email', type: 'text' },
      { label: 'Phone Number', key: 'phoneNumber', type: 'text', renderValue: formatUSPhoneNumber },
      ...userCommonFields,
    ].filter((field) => field !== null) as any,
  },
];

export const logFields = (variant: 'logs' | 'emailLogs') => [
  {
    fields: [
      { label: 'id', key: '_id', type: 'text', renderValue: toShortId },
      { label: 'Event Logged By', key: 'user.fullName', type: 'text' },
      { label: 'Email', key: variant === 'emailLogs' ? 'receiverDetails.sentTo' : 'user.email', type: 'text' },
      { label: 'Event', key: 'event', type: 'text' },
      { label: 'Date', key: 'createdAt', type: 'text', renderValue: formatUsDate },
      { label: 'Event Type', key: 'eventType', type: 'text', renderValue: convertUserType },
      ...(variant === 'emailLogs'
        ? [
            {
              label: 'Action',
              key: 'receiverDetails',
              type: 'text',
              renderValue: () => '',
              action: (data: any, mainData: any) => {
                return <EmailView extraButton recevierDetails={data?.receiverDetails} />;
              },
            },
          ]
        : []),
    ],
  },
];




export const NonApprovedUsers = {
  fields: [
    {
      label: 'id',
      key: 'id',
      type: 'text',
      renderValue: toShortId,
    },
    { label: 'Name', key: 'fullName', type: 'text' },
    { label: 'Email', key: 'email', type: 'text' },

    { label: 'Phone Number', key: 'phoneNumber', type: 'text', renderValue: formatUSPhoneNumber },
  ].filter((field) => field !== null) as any,
};

