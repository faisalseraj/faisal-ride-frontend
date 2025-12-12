// src/app/(dashboard)/jurisdictions/validations/jurisdiction.validation.ts
import * as yup from 'yup';
export const jurisdictionSchema = yup.object().shape({
  name: yup.string().required('Name is required'),
  description: yup.string().optional(),
  lat: yup.number().required('Latitude is required'),
  lng: yup.number().required('Longitude is required'),
  city: yup.string().required(),
  state: yup.string().required(),
  zip: yup.string().required(),
  county: yup.string().required(),
  chargesUpdatedAt: yup.date().nullable().optional(),
  isVerified: yup.boolean().optional(),

  charges: yup.object().shape({
    unloadedEnrouteMileage: yup.number().required('Required').min(0),
    loadedHookedMileage: yup.number().required('Required').min(0),
    impoundFee: yup.number().required('Required').min(0),
    privatePropertyTowFee: yup.number().required('Required').min(0),
    notificationFee: yup.number().required('Required').min(0),
    dailyImpoundRate: yup.number().required('Required').min(0),
  }),
});

export type JurisdictionFormValues = yup.InferType<typeof jurisdictionSchema>;
