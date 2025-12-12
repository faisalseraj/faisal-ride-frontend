import { ITier } from '@/app/_services/tiers.service';

// Cache for pricing data
let pricingCache: ITier[] | null = null;
let cacheTimestamp: number | null = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes in milliseconds

/**
 * Fetch pricing data with caching
 * This function can be used both on server-side (SSG) and client-side
 */
export async function getPricingData(): Promise<ITier[]> {
  // Check if we have valid cached data
  if (pricingCache && cacheTimestamp && Date.now() - cacheTimestamp < CACHE_DURATION) {
    return pricingCache;
  }

  try {
    // Try to fetch from the API first
    const baseUrl = process.env.NEXT_PUBLIC_API_URL;
    const apiUrl = `${baseUrl}/v1/tiers/active`;
    console.log('Fetching from API URL:', apiUrl);
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      // Add cache control for static generation
      next: { revalidate: 3600 }, // Revalidate every hour
    });

    if (response.ok) {
      const data = await response.json();
      const tiers = data.results || data;
      console.log('Successfully fetched tiers:', tiers);
      // Update cache
      pricingCache = tiers;
      cacheTimestamp = Date.now();

      return tiers;
    } else {
      console.warn(`API fetch failed with status ${response.status}: ${response.statusText}`);
      console.warn('API URL was:', apiUrl);
      return [];
    }
  } catch (error) {
    console.error('Error fetching pricing data from API:', error);
    return [];
  }
}

// /**
//  * Clear the pricing cache (useful for testing or manual cache invalidation)
//  */
// export function clearPricingCache(): void {
//   console.log('Clearing pricing cache');
//   pricingCache = null;
//   cacheTimestamp = null;
// }
// /**
//  * Get cached pricing data without making a new request
//  * Returns null if no cached data is available
//  */
// export function getCachedPricingData(): ITier[] | null {
//   if (pricingCache && cacheTimestamp && Date.now() - cacheTimestamp < CACHE_DURATION) {
//     return pricingCache;
//   }
//   return null;
// }
