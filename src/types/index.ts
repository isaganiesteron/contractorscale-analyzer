export type RulePriority = 'High' | 'Medium' | 'Low';

export interface SearchTermData {
  searchTerm: string;
  // 7-day metrics
  cost7Day: number;
  clicks7Day: number;
  conversions7Day: number;
  // 30-day metrics
  conversionRate30Day: number;
  // Legacy aggregated fields (backward compatibility)
  impressions: number;
  clicks: number;
  conversions: number;
  cost: number;
  averageCpc: number;
  conversionRate: number;
  // Rule matching results
  priority?: RulePriority;
  reason?: string;
}

export interface AnalysisResult {
  period: string;
  totalImpressions: number;
  totalClicks: number;
  totalConversions: number;
  totalCost: number;
  averageConversionRate: number;
  topSearchTerms: SearchTermData[];
  insights: string[];
  // Flagged search terms by priority
  highPriorityTerms: SearchTermData[];
  mediumPriorityTerms: SearchTermData[];
  lowPriorityTerms: SearchTermData[];
  // Summary statistics for wastage
  highPriorityCost: number;
  mediumPriorityCost: number;
}

