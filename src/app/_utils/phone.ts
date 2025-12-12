import { AsYouType, parsePhoneNumberFromString } from 'libphonenumber-js';

export function formatPhoneNumber(phone: string) {
  try {
    // Clean the input
    const cleaned = phone.replace(/\D/g, '');
    
    // Try to detect if it's a US number (10 digits)
    if (cleaned.length === 10) {
      const phoneNumber = parsePhoneNumberFromString(phone, 'US');
      if (phoneNumber && phoneNumber.isValid() && phoneNumber.country === 'US') {
        return phoneNumber.formatNational(); // e.g. (415) 555-1234
      }
    }
    
    // Try to detect if it's a Pakistan number (10-11 digits)
    if (cleaned.length === 10 || cleaned.length === 11) {
      // Check if it starts with 3 (Pakistan mobile pattern)
      if (cleaned.startsWith('3') || cleaned.startsWith('03')) {
        const phoneNumber = parsePhoneNumberFromString(phone, 'PK');
        if (phoneNumber && phoneNumber.isValid() && phoneNumber.country === 'PK') {
          return phoneNumber.formatNational(); // e.g. 0300 1234567
        }
      }
    }
    
    // If we can't determine the country, try auto-detection
    const phoneNumber = parsePhoneNumberFromString(phone);
    if (phoneNumber && phoneNumber.isValid()) {
      if (phoneNumber.country === 'US') {
        return phoneNumber.formatNational();
      } else if (phoneNumber.country === 'PK') {
        return phoneNumber.formatNational();
      }
    }
    
    // If all else fails, return the original phone
    return phone;
  } catch (e) {
    console.log('Phone formatting error:', e);
    return phone;
  }
}

// Legacy function for backward compatibility
export function formatUSPhoneNumber(phone: string) {
  return formatPhoneNumber(phone);
}

// Auto-format phone number as user types
export function formatPhoneNumberAsYouType(phone: string, country?: 'US' | 'PK') {
  try {
    const asYouType = new AsYouType(country);
    return asYouType.input(phone);
  } catch (e) {
    console.log('Auto-format error:', e);
    return phone;
  }
}

// Detect phone number country
export function detectPhoneCountry(phone: string): 'US' | 'PK' | 'UNKNOWN' {
  try {
    const cleaned = phone.replace(/\D/g, '');
    
    // US pattern: 10 digits, area code 2-9
    if (cleaned.length === 10 && /^[2-9]\d{2}\d{3}\d{4}$/.test(cleaned)) {
      return 'US';
    }
    
    // Pakistan pattern: 10-11 digits, starts with 3 or 03
    if ((cleaned.length === 10 || cleaned.length === 11) && /^(0?3\d{2})\d{7}$/.test(cleaned)) {
      return 'PK';
    }
    
    return 'UNKNOWN';
  } catch (e) {
    return 'UNKNOWN';
  }
}
