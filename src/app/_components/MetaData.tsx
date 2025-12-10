import { Metadata } from "next";

export const METADATA: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_FRONTEND_URL || 'https://hitsparkingmanager.com'),
  title: 'Hits Towing Manager | Smart Parking Management Solution',
  description:
    'Hits Towing Manager provides a cutting-edge smart parking management solution, streamlining parking operations for residential complexes, commercial spaces, and more.',
  openGraph: {
    title: 'Hits Towing Manager',
    description:
      'A smart parking management platform designed to optimize space usage, enhance security, and simplify parking operations.',
    url: process.env.NEXT_PUBLIC_FRONTEND_URL || 'https://hitsparkingmanager.com',
    siteName: 'Hits Towing Manager',
    images: [
      {
        url: '/images/logos/logo.svg',
        width: 1200,
        height: 630,
        alt: 'Hits Towing Manager Logo',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hits Towing Manager',
    description: 'Smart Parking Management Solution for modern parking needs.',
    images: ['/images/logos/logo.svg'],
  },
};