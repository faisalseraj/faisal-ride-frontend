'use client';

import * as yup from 'yup';

/**
 * Utility: string field that only allows numbers/decimals
 */
const numericStringField = yup
  .string()
  .matches(/^-?\d+(\.\d+)?$/, 'Must be a valid number')
  .nullable()
  .transform((val) => (val === '' ? null : val));

/**
 * Validation schema
 */
export const towRequestSchema = yup.object().shape({
  userType: yup.string(),
  licensePlates: yup
    .array()
    .of(
      yup.object().shape({
        plateText: yup.string().required('License plate is required'),
        croppedImage: yup.string(),
        completeImage: yup.string(),
      })
    )
    .min(1, 'At least one license plate is required'),
  requesterPhoneNumber: yup.string().required('Phone number of the requester is required'),
  vehicleYear: yup.string(),
  vehicleMake: yup.string(),

  requesterEmail: yup.string().required('Requester email is required'),
  requesterName: yup.string().required('Requester name is required'),
  vehicleModel: yup.string(),
  vehicleColor: yup.string(),
  vehicleType: yup.string(),
  driveType: yup.string(),
  vin: yup.string(),

  odometer: yup.string(),
  stockNumber: yup.string(),
  hasKeys: yup.boolean(),
  keysLocation: yup.string().when('hasKeys', {
    is: true,
    then: (schema) => schema.required('Keys location is required if keys are present'),
    otherwise: (schema) => schema.notRequired(),
  }),

  towType: yup.string().required('Tow type is required'),
  invoiceNumber: yup.string(),
  jurisdiction: yup.string(),
  driverBadgeNumber: yup.string(),
  truckNumber: yup.string(),
  eta: yup.string(),
  impoundDate: yup.string(),
  inventoryDate: yup.string(),
  vehicleSecuredDate: yup.string(),
  accountNotes: yup.string(),
  impoundNotes: yup.string(),
  gateCode: yup.string(),

  location: yup.object().shape({
    address: yup.string(),
    city: yup.string(),
    state: yup.string(),
    zip: yup.string(),
    lat: numericStringField,
    lng: numericStringField,
    distance: yup.string(),
  }),
  destination: yup.object().shape({
    address: yup.string(),
    city: yup.string(),
    state: yup.string(),
    zip: yup.string(),
    lat: numericStringField,
    lng: numericStringField,
    distance: yup.string(),
  }),
  towOperatorLocation: yup.object().shape({
    address: yup.string(),
    city: yup.string(),
    state: yup.string(),
    zip: yup.string(),
    lat: numericStringField,
    lng: numericStringField,
    distance: yup.string(),
  }),

  charges: yup.object().shape({
    unloadedEnrouteMileage: yup.object().shape({
      quantity: yup.number(),
      price: yup.number(),
    }),
    loadedHookedMileage: yup.object().shape({
      quantity: yup.number(),
      price: yup.number(),
    }),
    impoundFee: yup.object().shape({
      quantity: yup.number(),
      price: yup.number(),
    }),
    privatePropertyTowFee: yup.object().shape({
      quantity: yup.number(),
      price: yup.number(),
    }),
    notificationFee: yup.object().shape({
      quantity: yup.number(),
      price: yup.number(),
    }),
    dailyImpoundRate: yup.object().shape({
      quantity: yup.number(),
      price: yup.number(),
    }),
    consentTowFee: yup.number(), // For consent-based tows only
    subTotal: yup.number(),
  }),
});
