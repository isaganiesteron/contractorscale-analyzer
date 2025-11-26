import { writeFileSync, mkdirSync } from 'fs'
import { join } from 'path'
import { logger } from './logger.js'

const DEBUG_DIR = 'debug'

export class DebugExporter {
	private ensureDebugDir(): void {
		try {
			mkdirSync(DEBUG_DIR, { recursive: true })
		} catch (error) {
			logger.error(`Failed to create debug directory: ${error}`)
		}
	}

	exportRawAPIData(data: any): void {
		try {
			this.ensureDebugDir()
			const filename = join(DEBUG_DIR, 'raw-search-terms.json')
			writeFileSync(filename, JSON.stringify(data, null, 2))
			logger.debug(`Raw API data exported to ${filename}`)
		} catch (error) {
			logger.error(`Failed to export raw API data: ${error}`)
		}
	}

	exportTransformedRows(data: any): void {
		try {
			this.ensureDebugDir()
			const filename = join(DEBUG_DIR, 'transformed-rows.json')
			writeFileSync(filename, JSON.stringify(data, null, 2))
			logger.debug(`Transformed rows exported to ${filename}`)
		} catch (error) {
			logger.error(`Failed to export transformed rows: ${error}`)
		}
	}

	exportCombinedMetrics(data: any): void {
		try {
			this.ensureDebugDir()
			const filename = join(DEBUG_DIR, 'combined-metrics.json')
			writeFileSync(filename, JSON.stringify(data, null, 2))
			logger.debug(`Combined metrics exported to ${filename}`)
		} catch (error) {
			logger.error(`Failed to export combined metrics: ${error}`)
		}
	}

	exportCombinedMetricsCSV(data: any): void {
		try {
			this.ensureDebugDir()
			const filename = join(DEBUG_DIR, 'combined-metrics.csv')

			// CSV headers
			const headers = [
				'searchTerm',
				'cost7Day',
				'clicks7Day',
				'conversions7Day',
				'conversionRate30Day',
				'impressions',
				'clicks',
				'conversions',
				'cost',
				'averageCpc',
				'ctr',
				'conversionRate',
				'priority',
				'reason',
			]

			// Convert data to CSV rows
			const rows = data.map((item: any) => [
				this.escapeCSV(item.searchTerm),
				item.cost7Day,
				item.clicks7Day,
				item.conversions7Day,
				item.conversionRate30Day,
				item.impressions,
				item.clicks,
				item.conversions,
				item.cost,
				item.averageCpc,
				item.impressions > 0 ? ((item.clicks / item.impressions) * 100).toFixed(2) : 0,
				item.conversionRate,
				item.priority || '',
				this.escapeCSV(item.reason || ''),
			])

			// Combine headers and rows
			const csvContent = [
				headers.join(','),
				...rows.map((row: any[]) => row.join(',')),
			].join('\n')

			writeFileSync(filename, csvContent)
			logger.debug(`Combined metrics CSV exported to ${filename}`)
		} catch (error) {
			logger.error(`Failed to export combined metrics CSV: ${error}`)
		}
	}

	private escapeCSV(value: string): string {
		if (!value) return ''
		// Escape quotes and wrap in quotes if contains comma, newline, or quote
		if (value.includes(',') || value.includes('\n') || value.includes('"')) {
			return `"${value.replace(/"/g, '""')}"`
		}
		return value
	}

	exportAnalysis(data: any): void {
		try {
			this.ensureDebugDir()
			const filename = join(DEBUG_DIR, 'analysis.json')
			writeFileSync(filename, JSON.stringify(data, null, 2))
			logger.debug(`Analysis data exported to ${filename}`)
		} catch (error) {
			logger.error(`Failed to export analysis: ${error}`)
		}
	}
}
