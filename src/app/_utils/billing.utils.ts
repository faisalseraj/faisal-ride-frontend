/**
 * Utility functions for billing and subscription management
 */

import { getCurrency } from './currency';

export type BillingInterval = 'day' | 'week' | 'month' | 'year';

/**
 * Formats billing interval for display
 */
export const formatBillingInterval = (interval: BillingInterval): string => {
  switch (interval) {
    case 'day':
      return 'day';
    case 'week':
      return 'week';
    case 'month':
      return 'month';
    case 'year':
      return 'year';
    default:
      return 'month';
  }
};

/**
 * Formats billing interval with "per" prefix
 */
export const formatBillingIntervalWithPer = (interval: BillingInterval): string => {
  return `per ${formatBillingInterval(interval)}`;
};

/**
 * Formats price with billing interval
 */
export const formatPriceWithInterval = (price: number, interval: BillingInterval): string => {
  return `${getCurrency()}${price}/${formatBillingInterval(interval)}`;
};

/**
 * Gets the display text for billing frequency
 */
export const getBillingFrequencyText = (interval: BillingInterval): string => {
  switch (interval) {
    case 'day':
      return 'Daily';
    case 'week':
      return 'Weekly';
    case 'month':
      return 'Monthly';
    case 'year':
      return 'Yearly';
    default:
      return 'Monthly';
  }
};

/**
 * Calculates the equivalent monthly price for comparison
 */
export const getMonthlyEquivalentPrice = (price: number, interval: BillingInterval): number => {
  switch (interval) {
    case 'day':
      return price * 30; // Approximate monthly
    case 'week':
      return price * 4.33; // Approximate monthly
    case 'month':
      return price;
    case 'year':
      return price / 12;
    default:
      return price;
  }
};
