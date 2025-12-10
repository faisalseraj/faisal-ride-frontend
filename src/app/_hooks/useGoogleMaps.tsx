'use client';

import { useJsApiLoader } from '@react-google-maps/api';

export const libraries: ("places")[] = ['places'];

export function useGoogleMaps() {
  return useJsApiLoader({
    id: 'google-maps-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
    libraries,
  });
}