import { Badge, Box, HStack, Text } from '@chakra-ui/react';

import { ApartmentLicensesView } from '../Forms/NewLicensePlateNumberFormHandler';
import { EmailView } from '../Shared/EmailView';
import { IUserType } from '@/app/_types';
import { Mail } from 'lucide-react';
import { Phone } from 'lucide-react';
import { ResendVerificationLink } from '../Shared/ResendVerificationLink';
import { Tooltip } from '@/components/ui/tooltip';
import { UpdateUserStatus } from '../Shared/UpdateUserStatus';
import { format } from 'date-fns';
import { formatUSPhoneNumber } from '@/app/_utils/phone';
import { statusConfig } from '../Shared/TowRequestsTable';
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
export const companyGroups = (userType: IUserType) => [
  {
    fields: [
      { label: 'id', key: '_id', type: 'text', renderValue: toShortId },
      { label: 'Company Name', key: 'company.companyName', type: 'text' },
      { label: 'Owner Name', key: 'fullName', type: 'text' },
      { label: 'Owner email', key: 'email', type: 'text' }, // { label: 'User Type', key: 'userType', type: 'text', renderValue: convertEventType },
      { label: 'Phone Number', key: 'phoneNumber', type: 'text', renderValue: formatUSPhoneNumber },
      ...(userType === 'admin' ? userCommonFields : []),
    ],
  },
];

export const towCompanyGroups = (userType: IUserType) => [
  {
    fields: [
      { label: 'id', key: '_id', type: 'text', renderValue: toShortId },
      { label: 'Company Name', key: 'towCompany.companyName', type: 'text' },
      { label: 'Owner Name', key: 'fullName', type: 'text' },
      { label: 'Owner email', key: 'email', type: 'text' },
      // { label: 'User Type', key: 'userType', type: 'text', renderValue: convertEventType },
      { label: 'Phone Number', key: 'phoneNumber', type: 'text', renderValue: formatUSPhoneNumber },
      ...(userType === 'admin' ? userCommonFields : []),
    ],
  },
];

export const apartmentDetails = (userType: IUserType) => [
  {
    fields: [
      {
        label: 'id',
        key:
          userType === 'admin' || userType === 'apartment-complex-owner' || userType === 'apartment-complex-manager'
            ? '_id'
            : 'id',
        type: 'text',
        renderValue: toShortId,
      },
      { label: 'Apartment Name', key: 'apartmentComplexName', type: 'text' },
      { label: 'Total Parking Spaces', key: 'totalParkingSpaces', type: 'text' },
      { label: 'Max Apartments', key: 'maxApartments', type: 'text' },
      { label: 'Max License per renter', key: 'licensePlateLimitPerRenter', type: 'text' },

      { label: 'Available Parking Spaces', key: 'availableParkingSpaces', type: 'text' },
      {
        label: 'Allow Apartments',
        key: 'allowApartments',
        type: 'text',
        renderValue: (value: any) =>
          value === 'on' ? (
            <Text as="span" color="green.600">
              Allowed
            </Text>
          ) : (
            <Text as="span" color="red.600">
              Not Allowed
            </Text>
          ),
      },
      {
        label: 'Location',
        key: 'location',
        type: 'text',
        renderValue: (value: any) => {
          return (
            <Text fontSize="sm" color="gray.600" fontWeight="semibold">
              {`Lat: ${value?.lat}, Lng: ${value?.lng}`}
            </Text>
          );
        },
      },
    ],
  },
];

export const apartments = (userType: IUserType) => [
  {
    fields: [
      {
        label: 'id',
        key: '_id',
        type: 'text',
        renderValue: toShortId,
      },
      { label: 'Apartment Number', key: 'apartmentNumber', type: 'text' },
      { label: 'Max Allowed Renters', key: 'maxRentersAllowed', type: 'text' },
      { label: 'Max Allowed Occupants', key: 'maxOccupantsAllowed', type: 'text' },
      { label: 'Attached Renters', key: 'renters', type: 'text', renderValue: (value: any) => value?.length ?? 0 },
    ],
  },
];

export const apartmentsForRenter = () => [
  {
    fields: [
      {
        label: 'id',
        key: 'apartment._id',
        type: 'text',
        renderValue: toShortId,
      },
      { label: 'Apartment Complex', key: 'apartmentComplexName', type: 'text' },
      { label: 'Apartment Number', key: 'apartment.apartmentNumber', type: 'text' },
      // {
      //   label: 'Occupants',
      //   key: 'occupants',
      //   type: 'text',
      //   renderValue: (value: any) => <OccupantList occupants={value} />,
      // },
      // { label: 'Managers', key: 'renter', type: 'text', renderValue: (value: any) => value?.fullName },
      // { label: 'Employees', key: 'renter', type: 'text', renderValue: (value: any) => value?.email },
      {
        label: 'Licenses',
        key: 'apartment.licensePlates',
        type: 'text',
        renderValue: (licences: any, _: any, thisItem?: any) => {
          return (
            <ApartmentLicensesView
              limit={thisItem.licensePlateLimitPerRenter}
              licenses={licences}
              apartmentId={thisItem.apartment._id}
              renterId={thisItem?.apartment?.renters?.[0]}
              apartmentComplex={thisItem.apartmentComplex}
            />
          );
        },
      },
    ],
  },
];

export const renters = () => [
  {
    fields: [
      {
        label: 'id',
        key: 'renter._id',
        type: 'text',
        renderValue: toShortId,
      },
      { label: 'Renter Name', key: 'renter.fullName', type: 'text' },
      { label: 'Renter Email', key: 'renter.email', type: 'text' },
      {
        label: 'Is verified',
        key: 'renter.isVerified',
        type: 'text',
        renderValue: (value: string) => null,
        action: (data: any, _: any, thisItem: any) => {
          return <ResendVerificationLink userId={data?.renter?._id} isVerified={data?.renter?.isVerified} />;
        },
      },
      {
        label: 'Licenses',
        key: 'apartment.licensePlates',
        type: 'text',
        renderValue: (licences: any, _: any, thisItem: any) => {
          return (
            <ApartmentLicensesView
              limit={thisItem.apartmentComplex.licensePlateLimitPerRenter}
              disabled={!thisItem?.renter?.isVerified}
              apartmentId={thisItem?.apartment?._id}
              renterId={thisItem?.renter?._id}
              renterAvailableLicenses={thisItem.renter.licensePlates}
              apartmentComplex={thisItem?.apartmentComplex?.id}
              licenses={licences}
            />
          );
        },
      },
    ],
  },
];

export const renterEmployeesAndManagers = [
  {
    fields: [
      {
        label: 'id',
        key: '_id',
        type: 'text',
        renderValue: toShortId,
      },
      { label: 'Name', key: 'name', type: 'text' },
      { label: 'Email', key: 'email', type: 'text' },
      {
        label: 'Action',
        key: 'email',
        type: 'text',
        renderValue: (licences: any, mainData: any) => {
          return (
            <HStack gap={4}>
              <Phone size={20} color="green" />
              <Mail size={20} color="green" />
            </HStack>
          );
        },
      },
    ],
  },
];

export const EmployeeDetails = (userType: IUserType, skipUserType?: boolean, skipfields: any = {}) => [
  {
    fields: [
      {
        label: 'id',
        key: skipfields?.defaultKey || (userType === 'tow-company-employee' ? 'id' : '_id'),
        type: 'text',
        renderValue: toShortId,
      },
      { label: 'Name', key: 'fullName', type: 'text' },
      ...(userType === 'tow-company-employee'
        ? [
            {
              label: 'Type',
              key: 'isTowOperator',
              type: 'text',
              renderValue: (value: boolean) => (value ? 'Tow Operator' : 'Employee'),
            },
            {
              label: 'Badge Number',
              key: 'driverBadgeNumber',
              type: 'text',
            },
          ]
        : []),
      ...(userType === 'parking-spaces-provider-owner'
        ? [
            {
              label: 'Is Paid',
              key: 'isPaidParkingSpaceProvider',
              type: 'text',
              renderValue: (value: boolean) => (value ? 'Yes' : 'No'),
            },
          ]
        : []),
      { label: 'Email', key: 'email', type: 'text' },

      ...(skipfields?.noCompanyName
        ? []
        : userType.includes('apartment-complex')
        ? [{ label: 'Apartment Complex', key: 'apartmentComplex.apartmentComplexName', type: 'text' }]
        : [{ label: 'Tow Company', key: 'towCompanyId.towCompany.companyName', type: 'text' }]),

      { label: 'Phone Number', key: 'phoneNumber', type: 'text', renderValue: formatUSPhoneNumber },

      ...(skipUserType ? [] : [{ label: 'User Type', key: 'userType', type: 'text', renderValue: convertUserType }]),
      ...userCommonFields,
    ].filter((field) => field !== null) as any,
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

export const licenses = [
  {
    fields: [
      {
        label: 'License Number',
        key: 'license_number',
        type: 'text',
      },
      { label: 'State (Full)', key: 'state_full', type: 'text' },
      { label: 'State (Short)', key: 'state_short', type: 'text' },
      { label: 'Actions', key: 'id', type: 'text' },
    ],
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

export const availableRentersTable = [
  { label: 'Renter Name', key: 'fullName', type: 'text' },
  { label: 'Renter Email', key: 'email', type: 'text' },
  {
    label: 'Is verified',
    key: 'isVerified',
    type: 'text',
    renderValue: (value: string) => (value ? 'Yes, Verified' : 'No, Not verified'),
  },
  {
    label: 'Available Licenses',
    key: 'licensePlates',
    type: 'text',
    renderValue: (licences: any) => {
      return <Text>{licences?.length ?? 0}</Text>;
    },
  },
];

export const licensesTable = [
  { label: 'License', key: 'plate', type: 'text' },
  { label: 'State', key: 'stateShort', type: 'text' },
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

export const bookingFields = () => [
  {
    fields: [
      { label: 'id', key: 'id', type: 'text', renderValue: toShortId },

      {
        label: 'Booked By',
        key: 'bookedById',
        type: 'text',
        renderValue: (value: any) => {
          return (
            <Text>
              {' '}
              {value.fullName}
              <span style={{ fontSize: '10px', marginLeft: '8px' }}>({value.email})</span>
            </Text>
          );
        },
      },
      { label: 'License Plate', key: 'licensePlate', type: 'text' },
      {
        label: 'Parking Time',
        key: 'parkingTime',
        type: 'text',
        renderValue: (value: string, data: any) => {
          return `${value} `;
        },
      },

      {
        label: 'Parking Start Time',
        key: 'parkingStartTime',
        type: 'text',
        renderValue: (value: string) => (value ? format(new Date(value), 'PP • p') : '-'),
      },
      {
        label: 'Parking End Time',
        key: 'parkingEndTime',
        type: 'text',
        renderValue: (value: string) => (value ? format(new Date(value), 'PP • p') : '-'),
      },
      { label: 'Charges', key: 'payableCharges', type: 'text' },
      { label: 'Status', key: 'status', type: 'text' },
    ],
  },
];

// export const towRequests = (userType: IUserType, badge: any) => [
//   {
//     fields: [
//       {
//         label: 'id',
//         key: 'id',
//         type: 'text',
//         overflow: 'inherit',
//         renderValue: (value: any, _: any, item: any) => {
//           return (
//             <Box as='span' minW={'100px'} position="relative">
//               {' '}
//               {toShortId(value)} {badge && badge(item)}
//             </Box>
//           );
//         },
//       },
//       { label: 'Vin', key: 'vin', type: 'text' },
//       { label: 'License plate', key: 'licensePlates', type: 'text', renderValue: (value: any) => value[0].plateText },

//       ...(userType === 'parking-spaces-provider-owner'
//         ? []
//         : [{ label: 'Requester Email', key: 'requesterEmail', type: 'text' }]),
//       ...(userType === 'tow-company-employee'
//         ? [
//             {
//               label: 'Assigned By',
//               key: 'assignedByName',
//               type: 'text',
//               renderValue: (value: any, _: any, data: any) => (
//                 <Text>
//                   {' '}
//                   {data?.assignedByName}{' '}
//                   <Text as="span" fontSize={'8px'}>
//                     {data.assignedByEmail}
//                   </Text>
//                 </Text>
//               ),
//             },
//           ]
//         : []),
//     ],
//   },
// ];

// IUserType should match your app's type for user roles
// import { IUserType } from '@/types/user';

export const towRequests = (userType: any /* IUserType */, badge: any, isMobile?: boolean) => {
  // small helpers used in renderValue
  const renderPlate = (plates: any[]) => (plates && plates.length ? plates[0]?.plateText ?? '-' : '-');
  const renderVehicle = (item: any) =>
    `${item.vehicleYear ?? ''} ${item.vehicleMake ?? ''} ${item.vehicleModel ?? ''}`.trim() || '-';
  const renderAddress = (loc: any) => (loc?.address ? loc.address : '-');
  const renderCharges = (charges: any) => (charges?.subTotal != null ? `$${charges.subTotal}` : '-');
  const renderDate = (iso?: string) => (iso ? new Date(iso).toLocaleString() : '-');

  // Base (always useful)
  const baseFields = [
    {
      label: 'id',
      key: 'id',
      type: 'text',
      overflow: 'inherit',
      renderValue: (value: any, _: any, item: any) => (
        <Box as="span" minW={'100px'} position="relative">
          {toShortId(value)} {badge && badge(item)}
        </Box>
      ),
    },
    ...(isMobile
      ? [
          {
            label: 'Status',
            key: 'status',
            type: 'text',
            renderValue: (v: any) => <Badge bg={statusConfig[v]?.color}>{v ?? '-'}</Badge>,
          },
        ]
      : []),

    { label: 'VIN', key: 'vin', type: 'text' },
    { label: 'Plate', key: 'licensePlates', type: 'text', renderValue: (v: any) => renderPlate(v) },
    { label: 'Vehicle', key: 'vehicle', type: 'text', renderValue: (_: any, __: any, item: any) => renderVehicle(item) },
    { label: 'Created', key: 'createdAt', type: 'text', renderValue: (v: any) => renderDate(v) },
  ];

  // PSP (owners/managers/employees) — they created the request and need to know who is assigned and ETA
  const pspFields = [
    { label: 'Requester', key: 'requesterName', type: 'text' },
    { label: 'Requester Email', key: 'requesterEmail', type: 'text' },
    { label: 'Requester Phone', key: 'requesterPhoneNumber', type: 'text' },
    { label: 'Pickup', key: 'location', type: 'text', renderValue: (v: any) => renderAddress(v) },
    {
      label: 'Assigned Tow Company',
      key: 'towCompanyName',
      type: 'text',
      renderValue: (_: any, __: any, item: any) => item.towCompanyName || '-',
    },
    {
      label: 'Assigned Operator',
      key: 'assignedToName',
      type: 'text',
      renderValue: (_: any, __: any, item: any) => item.assignedToName || '-',
    },
    { label: 'ETA', key: 'eta', type: 'text', renderValue: (v: any) => (v ? new Date(v).toLocaleTimeString() : '-') },
    { label: 'Charges', key: 'charges', type: 'text', renderValue: (v: any) => renderCharges(v) },
  ];

  // Tow company manager/owner — needs to assign operator, see destination, jurisdiction and quick contact info
  const towManagerFields = [
    { label: 'Requester', key: 'requesterName', type: 'text' },
    { label: 'Requester Phone', key: 'requesterPhoneNumber', type: 'text' },
    { label: 'Pickup', key: 'location', type: 'text', renderValue: (v: any) => renderAddress(v) },
    { label: 'Destination', key: 'destination', type: 'text', renderValue: (v: any) => renderAddress(v) },
    { label: 'Jurisdiction', key: 'jurisdiction', type: 'text' },
    {
      label: 'Assigned Operator',
      key: 'assignedToName',
      type: 'text',
      renderValue: (_: any, __: any, item: any) => item.assignedToName || '-',
    },
    {
      label: 'Assigned By',
      key: 'assignedByName',
      type: 'text',
      renderValue: (_: any, __: any, item: any) => item.assignedByName || '-',
    },
    { label: 'ETA', key: 'eta', type: 'text', renderValue: (v: any) => (v ? new Date(v).toLocaleTimeString() : '-') },
    { label: 'Charges', key: 'charges', type: 'text', renderValue: (v: any) => renderCharges(v) },
  ];

  // Tow operator (employee) — needs pickup, destination, requester contact & truck/badge, and quick status
  const towOperatorFields = [
    { label: 'Pickup', key: 'location', type: 'text', renderValue: (v: any) => renderAddress(v) },
    { label: 'Destination', key: 'destination', type: 'text', renderValue: (v: any) => renderAddress(v) },
    { label: 'Requester', key: 'requesterName', type: 'text' },
    { label: 'Requester Phone', key: 'requesterPhoneNumber', type: 'text' },
    { label: 'Truck #', key: 'truckNumber', type: 'text' },
    { label: 'Badge #', key: 'driverBadgeNumber', type: 'text' },
    { label: 'Tow Operator Last Loc', key: 'towOperatorLocation', type: 'text', renderValue: (v: any) => renderAddress(v) },
    { label: 'ETA', key: 'eta', type: 'text', renderValue: (v: any) => (v ? new Date(v).toLocaleTimeString() : '-') },
  ];

  // Admin — full overview for auditing
  const adminFields = [
    {
      label: 'PSP Company',
      key: 'pspCompanyName',
      type: 'text',
      renderValue: (_: any, __: any, item: any) => item.pspCompanyName || '-',
    },
    {
      label: 'Tow Company',
      key: 'towCompanyName',
      type: 'text',
      renderValue: (_: any, __: any, item: any) => item.towCompanyName || '-',
    },
    { label: 'Requester Email', key: 'requesterEmail', type: 'text' },
    { label: 'Assigned By', key: 'assignedByName', type: 'text' },
    { label: 'Assigned To', key: 'assignedToName', type: 'text' },
    { label: 'Jurisdiction', key: 'jurisdiction', type: 'text' },
    { label: 'Charges', key: 'charges', type: 'text', renderValue: (v: any) => renderCharges(v) },
  ];

  // Build final fields per user type (keeps base fields first)
  let roleSpecific: any[] = [];

  switch (userType) {
    case 'admin':
      roleSpecific = adminFields;
      break;
    case 'tow-company-owner':
    case 'tow-company-manager':
      roleSpecific = towManagerFields;
      break;
    case 'tow-company-employee':
      roleSpecific = towOperatorFields;
      break;
    case 'parking-spaces-provider-owner':
    case 'parking-spaces-provider-manager':
    case 'parking-spaces-provider-employee':
      roleSpecific = pspFields;
      break;
    default:
      roleSpecific = []; // fallback - show base only
  }

  // Merge base + role fields and ensure uniqueness (by key)
  const merged = [...baseFields, ...roleSpecific];
  const uniqueFields = merged.filter((f, idx, arr) => arr.findIndex((a) => a.key === f.key) === idx);

  return [
    {
      fields: uniqueFields,
    },
  ];
};

export const searchUsersTable = [
  {
    label: 'id',
    key: 'id',
    type: 'text',
    renderValue: toShortId,
  },
  { label: 'Name', key: 'fullName', type: 'text' },
  { label: 'email', key: 'email', type: 'text' },
  { label: 'Phone Number', key: 'phoneNumber', type: 'text', renderValue: formatUSPhoneNumber },

  {
    label: 'Company Name',
    key: 'company.companyName',
    type: 'text',
    renderValue: (_: any, __: any, item: any) => {
      return item?.company?.companyName || item?.pspCompanyId?.company?.companyName;
    },
  },
  {
    label: 'User type',
    key: 'userType',
    type: 'text',
    renderValue: (value: any) => (value === 'tow-requester' ? 'Tow Requester' : value.split('-')[3]?.toUpperCase()),
  },
  {
    label: 'Is Email verified',
    key: 'isVerified',
    type: 'text',
    renderValue: (value: string) => null,
    action: (data: any) => {
      console.log(data, 'data is here');
      return <ResendVerificationLink userId={data?._id || data?.id} isVerified={data?.isVerified} />;
    },
  },
];
