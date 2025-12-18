import { Box } from '@chakra-ui/react';
import { ITier } from '@/app/_services/tiers.service';
import { LandingCTA } from '@/app/_components/landing/LandingCTA';
import { LandingFeatures } from '@/app/_components/landing/LandingFeatures';
import { LandingFooter } from '@/app/_components/landing/LandingFooter';
// Direct imports for static generation
import { LandingHeader } from '@/app/_components/landing/LandingHeader';
import { LandingHero } from '@/app/_components/landing/LandingHero';
import { LandingPricing } from '@/app/_components/landing/LandingPricing';
import { LandingTestimonials } from '@/app/_components/landing/LandingTestimonials';
import { LandingTrips } from '@/app/_components/landing/LandingTrips';
import { PageSEO } from '@/app/_components/SEO/PageSEO';
import { getPricingData } from '@/app/_utils/pricingData';
import { getCurrency } from '@/app/_utils/currency';

interface LandingPageProps {
  pricingData: ITier[];
}

// This function runs at build time to fetch data
export async function generateStaticParams() {
  // For static pages, we don't need to generate params
  return [];
}

// This function runs at build time to fetch data
export async function generateMetadata() {
  return {
    title: 'Faisal Ride - Your Journey, Shared Smartly',
    description: 'Faisal Ride connects professionals for safe, reliable inter-city carpooling. Save money, meet peers, and travel smarter with our smart carpooling platform.',
    keywords: 'carpooling, ride sharing, inter-city travel, professional carpooling, shared rides, commute together, sustainable travel',
  };
}

export default async function LandingPage() {
  // Fetch pricing data at build time
  const pricingData = await getPricingData();

  return (
    <>
      <PageSEO
        page="landing"
        title="Faisal Ride - Your Journey, Shared Smartly"
        description="Faisal Ride connects professionals for safe, reliable inter-city carpooling. Save money, meet peers, and travel smarter with our smart carpooling platform."
        keywords="carpooling, ride sharing, inter-city travel, professional carpooling, shared rides, commute together, sustainable travel"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: 'Faisal Ride',
          description: 'Smart carpooling platform connecting professionals for safe, reliable inter-city travel',
          applicationCategory: 'TravelApplication',
          operatingSystem: 'Web',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: getCurrency(),
          },
        }}
      />

      <Box minH="100vh">
        <LandingHeader />
        <LandingHero />
        <LandingFeatures />
        {/* <LandingTrips /> */}
        <LandingPricing staticTiers={pricingData} />
        <LandingTestimonials />
        <LandingCTA />
        <LandingFooter />
      </Box>
    </>
  );
}

// Dynamic page to fetch trips
export const dynamic = 'force-dynamic';
export const revalidate = 60; // Revalidate every minute for trips
