import { DEFAULT_CONFIG } from '../config/constants.js';

export const logger = {
  info: (message: string) => {
    console.log(`[INFO] ${message}`);
  },

  error: (message: string) => {
    console.error(`[ERROR] ${message}`);
  },

  warn: (message: string) => {
    console.warn(`[WARN] ${message}`);
  },

  debug: (message: string) => {
    if (DEFAULT_CONFIG.DEBUG) {
      console.log(`[DEBUG] ${message}`);
    }
  },

  success: (message: string) => {
    console.log(`[SUCCESS] ✓ ${message}`);
  },
};
