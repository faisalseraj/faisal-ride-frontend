import { ReactNode } from 'react';

export const metadata = {
  title: 'Schedule a Trip | Faisal Ride',
  description: 'Schedule your carpool trip and find travel companions',
};

export default function ScheduleTripLayout({ children }: { children: ReactNode }) {
  // Minimal layout - no sidebar, centered content
  return <>{children}</>;
}

