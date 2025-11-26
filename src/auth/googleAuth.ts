import { logger } from "../utils/logger.js"

export class GoogleAdsAuth {
	private clientId: string
	private clientSecret: string
	private developerToken: string
	private refreshToken: string

	constructor() {
		this.clientId = process.env.GOOGLE_ADS_CLIENT_ID || ""
		this.clientSecret = process.env.GOOGLE_ADS_CLIENT_SECRET || ""
		this.developerToken = process.env.GOOGLE_ADS_DEVELOPER_TOKEN || ""
		this.refreshToken = process.env.GOOGLE_ADS_REFRESH_TOKEN || ""

		this.validateCredentials()
	}

	private validateCredentials(): void {
		const missingVars: string[] = []

		if (!this.clientId) missingVars.push("GOOGLE_ADS_CLIENT_ID")
		if (!this.clientSecret) missingVars.push("GOOGLE_ADS_CLIENT_SECRET")
		if (!this.developerToken) missingVars.push("GOOGLE_ADS_DEVELOPER_TOKEN")
		if (!this.refreshToken) missingVars.push("GOOGLE_ADS_REFRESH_TOKEN")

		if (missingVars.length > 0) {
			logger.error(`Missing required environment variables: ${missingVars.join(", ")}`)
			logger.info("Please configure your .env file with Google Ads API credentials")
			process.exit(1)
		}
	}

	public getCredentials() {
		return {
			clientId: this.clientId,
			clientSecret: this.clientSecret,
			developerToken: this.developerToken,
			refreshToken: this.refreshToken,
		}
	}
}
