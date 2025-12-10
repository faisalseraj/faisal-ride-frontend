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
import { PageSEO } from '@/app/_components/SEO/PageSEO';
import { getPricingData } from '@/app/_utils/pricingData';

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
    title: 'Hits Towing Manager - Smart Parking Management Solution',
    description: 'Transform your parking management with our AI-powered solution. Real-time monitoring, GPS integration, and comprehensive analytics for modern parking needs.',
    keywords: 'smart parking, parking management, AI parking, real-time monitoring, GPS integration, parking analytics, property management',
  };
}

export default async function LandingPage() {
  // Fetch pricing data at build time
  const pricingData = await getPricingData();

  return (
    <>
      <PageSEO
        page="landing"
        title="Hits Towing Manager - Smart Parking Management Solution"
        description="Transform your parking management with our AI-powered solution. Real-time monitoring, GPS integration, and comprehensive analytics for modern parking needs."
        keywords="smart parking, parking management, AI parking, real-time monitoring, GPS integration, parking analytics, property management"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: 'Hits Towing Manager',
          description: 'Smart parking management solution with AI-powered features',
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'Web',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
        }}
      />

      <Box minH="100vh">
        <LandingHeader />
        <LandingHero />
        <LandingFeatures />
        <LandingPricing staticTiers={pricingData} />
        <LandingTestimonials />
        <LandingCTA />
        <LandingFooter />
      </Box>
    </>
  );
}

// Force static generation
export const dynamic = 'force-static';
export const revalidate = 3600; // Revalidate every hour
