'use client';

import BaseMap from './BaseMap';
import DirectionsModule from './DirectionsModule';
import React from 'react';
import { SearchBox } from './SearchBox';

export default function MapDirection() {
  const [origin, setOrigin] = React.useState<google.maps.LatLngLiteral | null>(null);
  const [dest, setDest] = React.useState<google.maps.LatLngLiteral | null>(null);
  const [summary, setSummary] = React.useState<string>('');

  return (
    <div>
      <SearchBox placeholder="Origin" onPlaceSelected={setOrigin} />
      <SearchBox placeholder="Destination" onPlaceSelected={setDest} />
      <div>{summary}</div>
      <BaseMap>
        <DirectionsModule origin={origin} destination={dest} onSummary={(mi, dur) => setSummary(`${mi} miles · ${dur}`)} />
      </BaseMap>
    </div>
  );
}
