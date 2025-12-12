import { Metadata } from "next";

export const METADATA: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_FRONTEND_URL || 'https://faisalride.com'),
  title: 'Faisal Ride | Your Journey, Shared Smartly',
  description:
    'Faisal Ride connects professionals for safe, reliable inter-city carpooling. Save money, meet peers, and travel smarter.',
  openGraph: {
    title: 'Faisal Ride',
    description:
      'Connect with professionals for safe, efficient, and sustainable inter-city carpooling experiences.',
    url: process.env.NEXT_PUBLIC_FRONTEND_URL || 'https://faisalride.com',
    siteName: 'Faisal Ride',
    images: [
      {
        url: '/images/logos/faisal_ride_logo_1.svg',
        width: 1200,
        height: 630,
        alt: 'Faisal Ride Logo',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Faisal Ride',
    description: 'Your journey, shared smartly. Professional carpooling for inter-city travel.',
    images: ['/images/logos/faisal_ride_logo_1.svg'],
  },
};