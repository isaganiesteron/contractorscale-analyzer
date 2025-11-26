import { GoogleAdsApi } from 'google-ads-api';
import { GoogleAdsAuth } from '../auth/googleAuth.js';
import { logger } from '../utils/logger.js';

export class AdsClient {
  private auth: GoogleAdsAuth;
  private client: GoogleAdsApi | null = null;

  constructor() {
    this.auth = new GoogleAdsAuth();
  }

  async initialize(): Promise<void> {
    try {
      logger.debug('Initializing Google Ads API client');
      const credentials = this.auth.getCredentials();

      this.client = new GoogleAdsApi({
        client_id: credentials.clientId,
        client_secret: credentials.clientSecret,
        developer_token: credentials.developerToken,
      });

      logger.success('Google Ads API client initialized');
    } catch (error) {
      logger.error(`Failed to initialize Ads client: ${error}`);
      throw error;
    }
  }

  getClient(): GoogleAdsApi {
    if (!this.client) {
      throw new Error('Ads client not initialized. Call initialize() first.');
    }
    return this.client;
  }
}
