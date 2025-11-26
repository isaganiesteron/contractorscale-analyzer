import "dotenv/config"
import { logger } from "./utils/logger.js"
import { DebugExporter } from "./utils/debugExport.js"
import { SearchTermsService } from "./ads/searchTerms.js"
import { DataProcessor } from "./analysis/dataProcessor.js"
import { MarkdownReportGenerator } from "./reporting/markdownReport.js"

async function main() {
	try {
		logger.info("Starting Google Ads analyzer...")

		const debugExporter = new DebugExporter()

		// Initialize services
		logger.info("Initializing services")
		const searchTermsService = new SearchTermsService()
		await searchTermsService.initialize()

		const dataProcessor = new DataProcessor()
		const reportGenerator = new MarkdownReportGenerator()

		// Fetch search terms data with raw data
		logger.info("Fetching search terms data")
		const fetchResult = await searchTermsService.fetchSearchTermsWithRawData("", "")

		// Export raw data for debugging
		logger.info("Exporting debug data")
		debugExporter.exportRawAPIData(fetchResult.rawAPIData)
		debugExporter.exportTransformedRows(fetchResult.transformedData)
		debugExporter.exportCombinedMetrics(fetchResult.combinedData)
		debugExporter.exportCombinedMetricsCSV(fetchResult.combinedData)

		// Process and analyze data
		logger.info("Processing and analyzing data")
		const analysis = await dataProcessor.processSearchTerms(fetchResult.combinedData, "Last 7 days + Previous 30 days")

		// Export analysis data for debugging
		logger.debug("Exporting analysis data")
		debugExporter.exportAnalysis(analysis)

		// Generate markdown report
		logger.info("Generating markdown report")
		const report = reportGenerator.generate(analysis)

		// Save report to file
		logger.info("Saving report to file")
		const today = new Date()
		const year = today.getFullYear()
		const month = String(today.getMonth() + 1).padStart(2, "0")
		const day = String(today.getDate()).padStart(2, "0")
		const filename = `adlington-homes-wastage-report-${year}-${month}-${day}.md`

		reportGenerator.saveReport(report, filename)

		logger.success("Analysis completed successfully")
	} catch (error) {
		logger.error(`Fatal error: ${error}`)
		process.exit(1)
	}
}

main()
