/**
 * Currency utility functions
 * Reads currency from environment variable, defaults to PKR
 */

export const DEFAULT_CURRENCY = 'PKR';

/**
 * Get the application currency from environment variable
 * Falls back to PKR if not set
 */
export const getCurrency = (): string => {
  if (typeof window !== 'undefined') {
    return process.env.NEXT_PUBLIC_CURRENCY || DEFAULT_CURRENCY;
  }
  return process.env.NEXT_PUBLIC_CURRENCY || DEFAULT_CURRENCY;
};

/**
 * Format price with currency symbol
 */
export const formatPrice = (price: number | string | undefined, currency?: string): string => {
  if (price === undefined || price === null || price === '') return '';
  const numPrice = typeof price === 'string' ? parseFloat(price) : price;
  if (isNaN(numPrice)) return '';
  
  const curr = currency || getCurrency();
  return `${curr} ${numPrice.toFixed(2)}`;
};

/**
 * Format price without decimal places (for whole numbers)
 */
export const formatPriceWhole = (price: number | string | undefined, currency?: string): string => {
  if (price === undefined || price === null || price === '') return '';
  const numPrice = typeof price === 'string' ? parseFloat(price) : price;
  if (isNaN(numPrice)) return '';
  
  const curr = currency || getCurrency();
  return `${curr} ${Math.round(numPrice)}`;
};

/**
 * Format price with currency symbol (compact version - just symbol and number)
 */
export const formatPriceCompact = (price: number | string | undefined, currency?: string): string => {
  if (price === undefined || price === null || price === '') return '';
  const numPrice = typeof price === 'string' ? parseFloat(price) : price;
  if (isNaN(numPrice)) return '';
  
  const curr = currency || getCurrency();
  return `${curr}${numPrice}`;
};

