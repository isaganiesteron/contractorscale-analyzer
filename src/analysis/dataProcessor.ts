import { SearchTermData, AnalysisResult, RulePriority } from "../types/index.js"
import { logger } from "../utils/logger.js"

interface RuleResult {
	priority: RulePriority
	reason: string
}

export class DataProcessor {
	async processSearchTerms(data: SearchTermData[], period: string): Promise<AnalysisResult> {
		try {
			logger.debug(`Processing ${data.length} search terms`)

			// Apply rules to each search term
			const processedData = data.map((term) => this.applyRules(term))

      // Calculate aggregate metrics across ALL search terms
			const totalImpressions = processedData.reduce((sum, item) => sum + item.impressions, 0)
			const totalClicks = processedData.reduce((sum, item) => sum + item.clicks, 0)
			const totalConversions = processedData.reduce((sum, item) => sum + item.conversions, 0)
			const totalCost = processedData.reduce((sum, item) => sum + item.cost, 0)
			const averageConversionRate = totalClicks > 0 ? totalConversions / totalClicks : 0

			const topSearchTerms = processedData.sort((a, b) => b.impressions - a.impressions).slice(0, 10)

			// Separate terms by priority
			const highPriorityTerms = processedData.filter((t) => t.priority === "High")
			const mediumPriorityTerms = processedData.filter((t) => t.priority === "Medium")
			const lowPriorityTerms = processedData.filter((t) => t.priority === "Low")

			// Calculate wastage cost for each priority
			const highPriorityCost = highPriorityTerms.reduce((sum, term) => sum + term.cost7Day, 0)
			const mediumPriorityCost = mediumPriorityTerms.reduce((sum, term) => sum + term.cost7Day, 0)

			const result: AnalysisResult = {
				period,
				totalImpressions,
				totalClicks,
				totalConversions,
				totalCost,
				averageConversionRate,
				topSearchTerms,
				insights: this.generateInsights(totalImpressions, totalClicks, totalConversions, processedData),
				highPriorityTerms,
				mediumPriorityTerms,
				lowPriorityTerms,
				highPriorityCost,
				mediumPriorityCost,
			}

			logger.success("Data processing completed")
			return result
		} catch (error) {
			logger.error(`Failed to process data: ${error}`)
			throw error
		}
	}

	private applyRules(term: SearchTermData): SearchTermData {
		const matchedRules: RuleResult[] = []
		const lowerTerm = term.searchTerm.toLowerCase()

		// Rule 1: Zero conversions + high spend
		if (term.conversions7Day === 0 && term.cost7Day > 20) {
			matchedRules.push({
				priority: "High",
				reason: "Zero conversions + high spend",
			})
		}

		// Rule 2: Low-intent keywords
		const lowIntentKeywords = ["free", "diy", "cheap", "jobs", "salary", "careers"]
		const matchedKeyword = lowIntentKeywords.find((keyword) => lowerTerm.includes(keyword))
		if (matchedKeyword) {
			matchedRules.push({
				priority: "High",
				reason: `Low-intent keywords: ${matchedKeyword}`,
			})
		}

		// Rule 3: Geographic mismatch
		const outsideIllawarraLocations = ["melbourne", "sydney cbd", "brisbane", "perth", "adelaide", "hobart", "canberra", "gold coast", "cairns"]
		const matchedLocation = outsideIllawarraLocations.find((location) => lowerTerm.includes(location))
		if (matchedLocation) {
			matchedRules.push({
				priority: "Medium",
				reason: `Geographic mismatch: ${matchedLocation}`,
			})
		}

		// Rule 4: Declining performance
		// 7d conversion rate < 50% of 30d conversion rate AND cost > $15
		if (term.cost7Day > 15 && term.conversionRate30Day > 0) {
			const convRate7Day = term.clicks7Day > 0 ? (term.conversions7Day / term.clicks7Day) * 100 : 0
			const threshold = term.conversionRate30Day * 0.5
			if (convRate7Day < threshold) {
				matchedRules.push({
					priority: "Medium",
					reason: "Declining performance",
				})
			}
		}

		// Rule 5: Low conversion rate
		// CTR > 2% but conversion rate < 1% AND cost > $10
		if (term.cost7Day > 10 && term.impressions > 0) {
			const ctr = (term.clicks7Day / term.impressions) * 100
			const convRate = term.clicks7Day > 0 ? (term.conversions7Day / term.clicks7Day) * 100 : 0
			if (ctr > 2 && convRate < 1) {
				matchedRules.push({
					priority: "Low",
					reason: "Low conversion rate",
				})
			}
		}

		// If no rules matched, return term as-is
		if (matchedRules.length === 0) {
			return term
		}

		// Determine the highest priority and combine reasons
		const priorityOrder = { High: 3, Medium: 2, Low: 1 }
		const highestPriority = matchedRules.reduce((prev, curr) => (priorityOrder[curr.priority] > priorityOrder[prev.priority] ? curr : prev)).priority

		const reasons = matchedRules.map((r) => r.reason).join(", ")

		return {
			...term,
			priority: highestPriority,
			reason: reasons,
		}
	}

	private generateInsights(impressions: number, clicks: number, conversions: number, processedData: SearchTermData[]): string[] {
		const insights: string[] = []

		if (impressions > 0) {
			const ctr = clicks / impressions
			insights.push(`Click-through rate: ${(ctr * 100).toFixed(2)}%`)
		}

		if (clicks > 0) {
			const conversionRate = conversions / clicks
			insights.push(`Conversion rate: ${(conversionRate * 100).toFixed(2)}%`)
		}

		// Add rule insights
		const flaggedTerms = processedData.filter((t) => t.priority)
		const highPriorityTerms = flaggedTerms.filter((t) => t.priority === "High")
		const mediumPriorityTerms = flaggedTerms.filter((t) => t.priority === "Medium")

		if (highPriorityTerms.length > 0) {
			insights.push(`${highPriorityTerms.length} high-priority keywords need attention`)
		}

		if (mediumPriorityTerms.length > 0) {
			insights.push(`${mediumPriorityTerms.length} medium-priority keywords with declining performance`)
		}

		return insights
	}
}
