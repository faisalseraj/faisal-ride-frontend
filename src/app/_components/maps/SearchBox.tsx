'use client';

import { Autocomplete } from '@react-google-maps/api';
import InputComponent from '@/components/Inputs/CustomInputField';
import React from 'react';

interface Props {
  placeholder?: string;
  onPlaceSelected: (latLng: { lat: number; lng: number }, address?: string) => void;
  style?: React.CSSProperties;
}

export const SearchBox = React.memo(function SearchBox({ placeholder, onPlaceSelected, style }: Props) {
  const acRef = React.useRef<google.maps.places.Autocomplete | null>(null);

  const handleChanged = () => {
    const place = acRef.current?.getPlace();
    if (!place) return;

    const loc = place.geometry?.location;
    if (loc) {
      onPlaceSelected({ lat: loc.lat(), lng: loc.lng() }, place.formatted_address);
    }
  };

  const acOptions = React.useMemo<google.maps.places.AutocompleteOptions>(
    () => ({
      // These fields are required for geometry to be returned by getPlace()
      fields: ['geometry', 'formatted_address', 'name'],
      // types: ['geocode'], // uncomment to bias to addresses only
    }),
    []
  );

  return (
    <div
      style={{
        position: 'absolute',
        top: 10,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 10,
        width: 'min(92vw, 420px)',
        ...style,
      }}
    >
      <Autocomplete onLoad={(ac) => (acRef.current = ac)} onPlaceChanged={handleChanged} options={acOptions}>
        {/* Plain input is required for Google to attach the predictions */}
        <InputComponent
          label="Search a place"
          type="text"
          placeholder={placeholder ?? 'Search a place…'}
          style={{
            width: '100%',
            padding: '10px 14px',
            borderRadius: 12,
            border: '1px solid #d0d7de',
            outline: 'none',
            fontSize: 14,
            background: '#fff',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
          }}
        />
      </Autocomplete>
    </div>
  );
});
