import { writeFileSync } from 'fs'
import { AnalysisResult } from '../types/index.js'
import { DEFAULT_CONFIG } from '../config/constants.js'
import { logger } from '../utils/logger.js'

export class MarkdownReportGenerator {
	generate(analysis: AnalysisResult): string {
		try {
			logger.debug('Generating markdown report')

			let report = `# 🔍 Search Term Wastage Report - Adlington Homes\n\n`

			// Header with metadata
			report += `**Generated:** ${new Date().toLocaleString()}\n`
			report += `**Period Analyzed:** Last 7 days vs Previous 30 days\n`
			report += `**Google Ads Customer ID:** ${DEFAULT_CONFIG.CUSTOMER_ID}\n\n`

			// High priority section
			if (analysis.highPriorityTerms.length > 0) {
				report += this.generateHighPrioritySection(analysis)
			}

			// Medium priority section
			if (analysis.mediumPriorityTerms.length > 0) {
				report += this.generateMediumPrioritySection(analysis)
			}

			// Summary section
			report += this.generateSummarySection(analysis)

			// Notes section
			report += this.generateNotesSection()

			// Next steps section
			report += this.generateNextStepsSection()

			logger.success('Markdown report generated')
			return report
		} catch (error) {
			logger.error(`Failed to generate report: ${error}`)
			throw error
		}
	}

	private generateHighPrioritySection(analysis: AnalysisResult): string {
		let section = `## ⚠️ High Priority - Recommended Negative Keywords\n\n`
		section += `| Search Term | 7d Cost | 7d Clicks | 7d Conv | 30d Conv Rate | Reason |\n`
		section += `|-------------|---------|-----------|---------|---------------|--------|\n`

		analysis.highPriorityTerms.forEach((term) => {
			const searchTerm = `"${term.searchTerm}"`
			const cost = `$${term.cost7Day.toFixed(2)}`
			const clicks = term.clicks7Day.toString()
			const conversions = term.conversions7Day.toString()
			const convRate = `${term.conversionRate30Day.toFixed(2)}%`
			const reason = term.reason || 'N/A'

			section += `| ${searchTerm} | ${cost} | ${clicks} | ${conversions} | ${convRate} | ${reason} |\n`
		})

		section += `\n`
		return section
	}

	private generateMediumPrioritySection(analysis: AnalysisResult): string {
		let section = `## 🟡 Medium Priority - Review Recommended\n\n`
		section += `| Search Term | 7d Cost | 7d Clicks | 7d Conv | 30d Conv Rate | Reason |\n`
		section += `|-------------|---------|-----------|---------|---------------|--------|\n`

		analysis.mediumPriorityTerms.forEach((term) => {
			const searchTerm = `"${term.searchTerm}"`
			const cost = `$${term.cost7Day.toFixed(2)}`
			const clicks = term.clicks7Day.toString()
			const conversions = term.conversions7Day.toString()
			const convRate = `${term.conversionRate30Day.toFixed(2)}%`
			const reason = term.reason || 'N/A'

			section += `| ${searchTerm} | ${cost} | ${clicks} | ${conversions} | ${convRate} | ${reason} |\n`
		})

		section += `\n`
		return section
	}

	private generateSummarySection(analysis: AnalysisResult): string {
		let section = `## 📊 Summary\n\n`

		const totalWastage = analysis.highPriorityCost + analysis.mediumPriorityCost
		const monthlyWastage = totalWastage * 4.33 // Approximate 4.33 weeks per month

		section += `- **Total search terms analyzed:** ${analysis.highPriorityTerms.length + analysis.mediumPriorityTerms.length + analysis.lowPriorityTerms.length} terms\n`
		section += `- **High priority negatives:** ${analysis.highPriorityTerms.length} terms ($${analysis.highPriorityCost.toFixed(2)} 7-day waste)\n`
		section += `- **Medium priority negatives:** ${analysis.mediumPriorityTerms.length} terms ($${analysis.mediumPriorityCost.toFixed(2)} 7-day waste)\n`
		section += `- **Total potential 7-day wastage:** $${totalWastage.toFixed(2)}\n`
		section += `- **Estimated monthly waste (4.33 weeks):** $${monthlyWastage.toFixed(2)}\n\n`

		return section
	}

	private generateNotesSection(): string {
		let section = `## 💡 Notes\n\n`
		section += `- Search term data may show lower conversion counts than keyword data due to privacy thresholds\n`
		section += `- Some search terms are anonymized by Google when below threshold\n`
		section += `- Review high-cost terms with zero conversions first\n`
		section += `- Rules applied:\n`
		section += `  - **Rule 1:** 0 conversions + cost > $20 = High Priority\n`
		section += `  - **Rule 2:** Contains low-intent keywords (free, diy, cheap, jobs, salary, careers) = High Priority\n`
		section += `  - **Rule 3:** Geographic mismatch (outside Illawarra) = Medium Priority\n`
		section += `  - **Rule 4:** Declining performance (7d rate < 50% of 30d) AND cost > $15 = Medium Priority\n`
		section += `  - **Rule 5:** High CTR (>2%) but low conversion rate (<1%) AND cost > $10 = Low Priority\n\n`

		return section
	}

	private generateNextStepsSection(): string {
		let section = `## ✅ Next Steps\n\n`
		section += `1. Review high priority terms and add as negative keywords in Google Ads\n`
		section += `2. Consider adding medium priority terms after further review\n`
		section += `3. Monitor performance weekly and adjust negative keywords as needed\n`
		section += `4. [Future: Button to sync negatives back to Google Ads automatically]\n\n`

		return section
	}

	saveReport(content: string, filename: string): void {
		try {
			writeFileSync(filename, content)
			logger.success(`Report saved to ${filename}`)
		} catch (error) {
			logger.error(`Failed to save report: ${error}`)
			throw error
		}
	}
}
