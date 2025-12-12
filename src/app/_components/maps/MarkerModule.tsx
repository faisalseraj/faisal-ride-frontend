'use client';

import { MarkerF } from '@react-google-maps/api';

interface Props {
  positions: google.maps.LatLngLiteral[];
}

export default function MarkerModule({ positions }: Props) {
  return (
    <>
      {positions.map((pos, i) => (
        <MarkerF
          key={i}
          position={pos}
          icon={{
            url: '/vehicle.png',
            scaledSize: new google.maps.Size(36, 36),
            anchor: new google.maps.Point(18, 18),
          }}
        />
      ))}
    </>
  );
}