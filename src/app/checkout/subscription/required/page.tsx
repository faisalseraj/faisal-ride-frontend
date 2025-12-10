import { SubscriptionRequiredPage } from './_components/SubscriptionRequiredPage';
import { getPricingData } from '@/app/_utils/pricingData';

export default async function SubscriptionRequired() {
  // Fetch pricing data at build time for static generation
  // const staticTiers = await getPricingData();

  return <SubscriptionRequiredPage  />;
}
