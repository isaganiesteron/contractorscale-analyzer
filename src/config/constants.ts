export const API_VERSION = 'v17';
export const GOOGLE_ADS_API_BASE = 'https://googleads.googleapis.com';

export const DEFAULT_CONFIG = {
  DEBUG: process.env.DEBUG === 'true',
  CUSTOMER_ID: process.env.GOOGLE_ADS_CUSTOMER_ID || '',
};

