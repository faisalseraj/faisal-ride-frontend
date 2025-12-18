// src/app/(dashboard)/jurisdictions/constants/TableFields.ts
import { IJurisdiction } from '@/app/_services/jurisdiction.service';
import { formatPrice } from '@/app/_utils/currency';

const money = (v: number | undefined) => (typeof v === 'number' && !Number.isNaN(v) ? formatPrice(v) : '-');

export const jurisdictionFields = () => [
  {
    title: 'Jurisdictions',
    fields: [
      { key: 'name', label: 'Name' },
      { key: 'description', label: 'Description' },
      { key: 'lat', label: 'Lat & Lng', renderValue: (v: number, _: any, item: any) => `${item.lat}, ${item.lng}` },
      {
        key: 'chargesUpdatedAt',
        label: 'Charges Updated',
        renderValue: (v: string) => (v ? new Date(v).toLocaleDateString() : 'Never'),
      },
      {
        key: 'isVerified',
        label: 'Verified',
        renderValue: (v: boolean) => (v ? '✅ Verified' : '❌ Unverified'),
      },
      {
        key: 'city',
        label: 'City',
        renderValue: (v: string) => v,
      },
      {
        key: 'state',
        label: 'State',
        renderValue: (v: string) => v,
      },
      {
        key: 'county',
        label: 'County',
        renderValue: (v: string) => v,
      },
      {
        key: 'zip',
        label: 'Zip',
        renderValue: (v: string) => v,
      },

      {
        key: 'charges.unloadedEnrouteMileage',
        label: 'Unloaded Enroute',
        renderValue: (v: number, row: IJurisdiction) => money(v),
      },
      {
        key: 'charges.loadedHookedMileage',
        label: 'Loaded Hooked',
        renderValue: (v: number, row: IJurisdiction) => money(v),
      },
      {
        key: 'charges.impoundFee',
        label: 'Impound Fee',
        renderValue: (v: number, row: IJurisdiction) => money(v),
      },
      {
        key: 'charges.privatePropertyTowFee',
        label: 'Private Property Tow',
        renderValue: (v: number, row: IJurisdiction) => money(v),
      },
      {
        key: 'charges.notificationFee',
        label: 'Notification Fee',
        renderValue: (v: number, row: IJurisdiction) => money(v),
      },
      {
        key: 'charges.dailyImpoundRate',
        label: 'Daily Impound',
        renderValue: (v: number, row: IJurisdiction) => money(v),
      },
    ],
  },
];
