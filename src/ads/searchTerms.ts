import { SearchTermData } from "../types/index.js"
import { logger } from "../utils/logger.js"
import { AdsClient } from "./adsClient.js"
import { DEFAULT_CONFIG } from "../config/constants.js"

export interface FetchResult {
	rawAPIData: {
		last7Days: any[]
		previous30Days: any[]
	}
	transformedData: {
		last7Days: SearchTermData[]
		previous30Days: SearchTermData[]
	}
	combinedData: SearchTermData[]
}

export class SearchTermsService {
	private adsClient: AdsClient
	private customer: any

	constructor() {
		this.adsClient = new AdsClient()
	}

	async initialize(): Promise<void> {
		try {
			logger.info("Initializing SearchTermsService...")
			await this.adsClient.initialize()

			const client = this.adsClient.getClient()
			const refreshToken = process.env.GOOGLE_ADS_REFRESH_TOKEN

			if (!refreshToken) {
				throw new Error("GOOGLE_ADS_REFRESH_TOKEN environment variable is required")
			}

			if (!DEFAULT_CONFIG.CUSTOMER_ID) {
				throw new Error("GOOGLE_ADS_CUSTOMER_ID configuration is required")
			}

			logger.info(`Creating Customer instance with customer ID: ${DEFAULT_CONFIG.CUSTOMER_ID}`)

			// Check if we're using a child account under a manager
			const isChildAccount = DEFAULT_CONFIG.CUSTOMER_ID !== "9604687125"

			this.customer = client.Customer({
				customer_id: DEFAULT_CONFIG.CUSTOMER_ID,
				refresh_token: refreshToken,
				login_customer_id: isChildAccount ? "9604687125" : DEFAULT_CONFIG.CUSTOMER_ID,
			})

			logger.success("SearchTermsService initialized successfully")
		} catch (error) {
			logger.error(`Failed to initialize SearchTermsService: ${error}`)
			throw error
		}
	}

	async fetchSearchTerms(startDate: string, endDate: string): Promise<SearchTermData[]> {
		const result = await this.fetchSearchTermsWithRawData(startDate, endDate)
		return result.combinedData
	}

	async fetchSearchTermsWithRawData(startDate: string, endDate: string): Promise<FetchResult> {
		try {
			logger.debug(`Fetching search terms from ${startDate} to ${endDate}`)

			if (!this.customer) {
				throw new Error("SearchTermsService not initialized. Call initialize() first.")
			}

			// Calculate date ranges
			const { last7Days, previous30Days } = this.calculateDateRanges()

			// Fetch raw API data for last 7 days
			logger.debug(`Fetching last 7 days data from ${last7Days.startDate} to ${last7Days.endDate}`)
			const last7DaysRawAPI = await this.querySearchTermsRaw(last7Days.startDate, last7Days.endDate)
			const last7DaysTransformed = this.transformRows(last7DaysRawAPI)

			// Fetch raw API data for previous 30 days
			logger.debug(`Fetching previous 30 days data from ${previous30Days.startDate} to ${previous30Days.endDate}`)
			const previous30DaysRawAPI = await this.querySearchTermsRaw(previous30Days.startDate, previous30Days.endDate)
			const previous30DaysTransformed = this.transformRows(previous30DaysRawAPI)

			// Combine metrics: 7-day cost/clicks/conversions + 30-day conv rate
			const combinedData = this.combineMetrics(last7DaysTransformed, previous30DaysTransformed)

			logger.success(`Fetched ${combinedData.length} unique search terms`)
			return {
				rawAPIData: {
					last7Days: last7DaysRawAPI,
					previous30Days: previous30DaysRawAPI,
				},
				transformedData: {
					last7Days: last7DaysTransformed,
					previous30Days: previous30DaysTransformed,
				},
				combinedData,
			}
		} catch (error) {
			logger.error(`Failed to fetch search terms: ${error}`)
			throw error
		}
	}

	private calculateDateRanges(): {
		last7Days: { startDate: string; endDate: string }
		previous30Days: { startDate: string; endDate: string }
	} {
		const today = new Date()

		// Last 7 days: today to 7 days ago
		const last7DaysEnd = new Date(today)
		const last7DaysStart = new Date(today)
		last7DaysStart.setDate(last7DaysStart.getDate() - 7)

		// Previous 30 days: 8 days ago to 37 days ago
		const previous30DaysEnd = new Date(today)
		previous30DaysEnd.setDate(previous30DaysEnd.getDate() - 8)
		const previous30DaysStart = new Date(today)
		previous30DaysStart.setDate(previous30DaysStart.getDate() - 37)

		return {
			last7Days: {
				startDate: this.formatDate(last7DaysStart),
				endDate: this.formatDate(last7DaysEnd),
			},
			previous30Days: {
				startDate: this.formatDate(previous30DaysStart),
				endDate: this.formatDate(previous30DaysEnd),
			},
		}
	}

	private formatDate(date: Date): string {
		const year = date.getFullYear()
		const month = String(date.getMonth() + 1).padStart(2, "0")
		const day = String(date.getDate()).padStart(2, "0")
		return `${year}-${month}-${day}`
	}

	private async querySearchTermsRaw(startDate: string, endDate: string): Promise<any[]> {
		try {
			logger.debug(`Querying search_term_view from ${startDate} to ${endDate}`)

			const gaqlQuery = `
        SELECT
          search_term_view.search_term,
          metrics.impressions,
          metrics.clicks,
          metrics.conversions,
          metrics.cost_micros,
          metrics.average_cpc
        FROM
          search_term_view
        WHERE
          segments.date BETWEEN '${startDate}' AND '${endDate}'
          AND campaign.status = 'ENABLED'
        LIMIT 50000
      `

			const rows = await this.customer.query(gaqlQuery)

			logger.debug(`Query succeeded with ${rows.length} rows`)
			return rows
		} catch (error) {
			logger.error(`Failed to query search terms for ${startDate} to ${endDate}: ${error}`)
			throw error
		}
	}

	private transformRows(rows: any[]): SearchTermData[] {
		return rows.map((row) => {
			// API v21 returns nested objects, not dot notation
			const costMicros = row.metrics?.cost_micros || 0
			const averageCpcMicros = row.metrics?.average_cpc || 0
			const clicks = row.metrics?.clicks || 0
			const conversions = row.metrics?.conversions || 0
			const impressions = row.metrics?.impressions || 0
			const cost = costMicros / 1_000_000
			const conversionRate = clicks > 0 ? (conversions / clicks) * 100 : 0

			return {
				searchTerm: row.search_term_view?.search_term || "",
				// New period-specific fields (will be set by combineMetrics)
				cost7Day: 0,
				clicks7Day: 0,
				conversions7Day: 0,
				conversionRate30Day: 0,
				// Legacy fields (used during transformation)
				impressions,
				clicks,
				conversions,
				cost,
				averageCpc: averageCpcMicros / 1_000_000,
				conversionRate,
			}
		})
	}

	private combineMetrics(last7DaysData: SearchTermData[], previous30DaysData: SearchTermData[]): SearchTermData[] {
		// Create map from 7-day data (primary source)
		const dataMap = new Map<string, SearchTermData>()

		// Add 7-day metrics
		for (const item of last7DaysData) {
			dataMap.set(item.searchTerm, {
				searchTerm: item.searchTerm,
				cost7Day: item.cost,
				clicks7Day: item.clicks,
				conversions7Day: item.conversions,
				conversionRate30Day: 0, // Will be updated from 30-day data
				// Legacy fields (will use 7-day as default)
				impressions: item.impressions,
				clicks: item.clicks,
				conversions: item.conversions,
				cost: item.cost,
				averageCpc: item.averageCpc,
				conversionRate: item.conversionRate,
			})
		}

		// Add 30-day conversion rate
		for (const item of previous30DaysData) {
			const existing = dataMap.get(item.searchTerm)
			if (existing) {
				// Update with 30-day conversion rate
				existing.conversionRate30Day = item.conversionRate
			} else {
				// If term doesn't exist in 7-day data, create it with 0 values for 7-day metrics
				dataMap.set(item.searchTerm, {
					searchTerm: item.searchTerm,
					cost7Day: 0,
					clicks7Day: 0,
					conversions7Day: 0,
					conversionRate30Day: item.conversionRate,
					// Legacy fields (will use 30-day)
					impressions: item.impressions,
					clicks: item.clicks,
					conversions: item.conversions,
					cost: item.cost,
					averageCpc: item.averageCpc,
					conversionRate: item.conversionRate,
				})
			}
		}

		return Array.from(dataMap.values())
	}
}
