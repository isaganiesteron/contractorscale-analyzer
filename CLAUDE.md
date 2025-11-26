# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**contractorscale-cli** is a Google Ads API data analyzer and markdown report generator. It fetches search term performance data from Google Ads accounts, processes it for analysis, and generates formatted markdown reports with key performance metrics and insights.

## Build and Development Commands

```bash
# Build TypeScript to JavaScript
npm run build

# Run in development (directly with ts-node)
npm run dev

# Start compiled application
npm start

# Clean build artifacts
npm run clean
```

## Tech Stack

- **Language**: TypeScript (ES2020 target)
- **Runtime**: Node.js with ES modules
- **API Client**: google-ads-api v16
- **Utilities**: chalk (styling), dotenv (env config)

## Architecture Overview

The codebase follows a modular, layered architecture:

### Layer 1: Authentication (`src/auth/googleAuth.ts`)
- Handles Google Ads API credential validation
- Validates required environment variables: `GOOGLE_ADS_CLIENT_ID`, `GOOGLE_ADS_CLIENT_SECRET`, `GOOGLE_ADS_DEVELOPER_TOKEN`, `GOOGLE_ADS_REFRESH_TOKEN`
- Exits immediately if credentials are missing
- Used by `AdsClient` for API initialization

### Layer 2: API Integration (`src/ads/`)
- **AdsClient** (`adsClient.ts`): Central API client that initializes the google-ads-api library with auth credentials. Currently has TODOs for full implementation.
- **SearchTermsService** (`searchTerms.ts`): Fetches search term performance data for a date range. Currently returns mock data (TODO: implement actual API calls).

### Layer 3: Data Processing (`src/analysis/`)
- **DataProcessor** (`dataProcessor.ts`): Transforms raw search term data into aggregated analysis results
  - Calculates totals: impressions, clicks, conversions, cost
  - Computes derived metrics: conversion rate, CTR
  - Extracts top 10 search terms by impressions
  - Generates performance insights
- **Comparator** (`comparator.ts`): Available for period-over-period analysis (not yet integrated)

### Layer 4: Reporting (`src/reporting/`)
- **MarkdownReportGenerator** (`markdownReport.ts`): Converts analysis results to formatted markdown
  - Sections: Performance Metrics table, Top Search Terms table, Key Insights
  - Configurable via ReportOptions (includeMetrics, includeTopTerms, includeInsights)
  - Includes utility methods to save reports to files

### Supporting Utilities
- **Logger** (`src/utils/logger.ts`): Prefixed console output (INFO, ERROR, WARN, DEBUG, SUCCESS). Debug level controlled by `DEBUG` environment variable.
- **Helpers** (`src/utils/helpers.ts`): Formatting utilities (currency, percentage, numbers) and date range calculations
- **Types** (`src/types/index.ts`): TypeScript interfaces for SearchTermData, AnalysisResult, ReportOptions

## Data Flow

1. **Entry point** (`src/index.ts`): Orchestrates the workflow
2. Initialize `AdsClient` (validates Google Ads credentials)
3. Use `SearchTermsService` to fetch data for the last 30 days
4. Pass data to `DataProcessor` for aggregation and analysis
5. Send analysis result to `MarkdownReportGenerator`
6. Output generated markdown to console (report can be saved to file)

## Environment Configuration

Required `.env` variables:
```
GOOGLE_ADS_CLIENT_ID=<value>
GOOGLE_ADS_CLIENT_SECRET=<value>
GOOGLE_ADS_DEVELOPER_TOKEN=<value>
GOOGLE_ADS_REFRESH_TOKEN=<value>
GOOGLE_ADS_CUSTOMER_ID=<value>  # Used in config/constants.ts
DEBUG=true|false  # Optional, enables debug logging
```

## Key Configuration

- **API Version**: v17 (hardcoded in `src/config/constants.ts`)
- **API Base URL**: https://googleads.googleapis.com
- **Default Analysis Period**: 30 days
- **Top Terms Limit**: 10 items

## Integration Points with google-ads-api

The `AdsClient` and `SearchTermsService` classes handle Google Ads API integration:

**AdsClient** (`src/ads/adsClient.ts`):
- ✅ **Client initialization**: Instantiates GoogleAdsApi with auth credentials from GoogleAdsAuth
- ✅ **getClient()**: Returns the initialized client for use by service classes

**SearchTermsService** (`src/ads/searchTerms.ts`):
- ✅ **initialize()**: Creates Customer instance with refresh_token for making authenticated queries
- ✅ **fetchSearchTerms()**: Queries search_term_view resource with dual date ranges:
  - Last 7 days: Today back to 7 days ago
  - Previous 30 days: Day 8-37 days ago
- ✅ **Data transformation**: Converts API response (with cost_micros) to SearchTermData format
- Uses `customer.report()` method with ReportOptions for automatic response parsing
- Filters to ENABLED campaigns and ad groups only
- Limits results to 50,000 records per query
- Returns combined SearchTermData[] from both date ranges (not aggregated)

## Important Notes

- The application uses ES modules (`"type": "module"` in package.json). All imports must use `.js` file extensions.
- TypeScript strict mode is enabled.
- Source maps and declaration files are generated during build.
- Google Ads API client initialization and search term fetching are not yet fully implemented (marked with TODO comments).
