# ContractorScale Google Ads Analyzer

A CLI tool that analyzes Google Ads search term performance and generates wastage reports with rule-based keyword prioritization.

## Setup

### Prerequisites
- Node.js 18+
- Google Ads API credentials (v21.0.1)
- Google Ads customer account access

### Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory with your Google Ads credentials:
```
GOOGLE_ADS_CUSTOMER_ID=your_customer_id
GOOGLE_ADS_REFRESH_TOKEN=your_refresh_token
GOOGLE_ADS_CLIENT_ID=your_client_id
GOOGLE_ADS_CLIENT_SECRET=your_client_secret
GOOGLE_ADS_DEVELOPER_TOKEN=your_developer_token
```

## Usage

### Build the project
```bash
npm run build
```

### Run the analyzer
```bash
npm start
```

The tool will:
1. Fetch search term data from the last 7 days and previous 30 days
2. Apply 5 rule-based filters to identify underperforming keywords
3. Generate debug files in `/debug`:
   - `raw-search-terms.json` - Raw API response data
   - `transformed-rows.json` - Transformed search term data
   - `combined-metrics.json` - Combined 7-day and 30-day metrics
   - `combined-metrics.csv` - CSV export of combined metrics
   - `analysis.json` - Final analysis with rule results
4. Generate a markdown report: `adlington-homes-wastage-report-YYYY-MM-DD.md`

## Filtering Rules

The analyzer applies 5 rules to prioritize keywords:

1. **Zero Conversions + High Spend** (High Priority)
   - Conversions = 0 AND 7-day cost > $20

2. **Low-Intent Keywords** (High Priority)
   - Matches: free, diy, cheap, jobs, salary, careers

3. **Geographic Mismatch** (Medium Priority)
   - Matches locations outside Illawarra region

4. **Declining Performance** (Medium Priority)
   - 7-day conversion rate < 50% of 30-day rate AND 7-day cost > $15

5. **Low Conversion Rate** (Low Priority)
   - CTR > 2% but conversion rate < 1% AND 7-day cost > $10

## Development

Run in development mode with TypeScript:
```bash
npm run dev
```

Clean build artifacts:
```bash
npm run clean
```

## Output Files

### Report
- `adlington-homes-wastage-report-YYYY-MM-DD.md` - Professional markdown report with:
  - High priority keywords table (7-day metrics + 30-day conversion rate)
  - Medium priority keywords table
  - Wastage cost summary and monthly estimates
  - Rule explanations and data notes

### Debug Files (in `/debug` folder)
- JSON files for data inspection and verification
- CSV export for spreadsheet analysis

## License

MIT
