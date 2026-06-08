export interface PriceRange {
  min: number
  max: number
}

export interface EbayData {
  listing_count: number
  avg_price: number
  price_range: PriceRange
  sponsored_count: number
  sponsored_ratio: number
  seller_count: number
  total_units_sold: number
  status: string
}

export interface GoogleData {
  ad_count: number
  merchant_count: number
  multi_source_listings: number
  avg_price: number
  price_range: PriceRange
  status: string
}

export interface FacebookData {
  ad_count: number
  status: string
}

export interface Sources {
  ebay: EbayData
  google_shopping: GoogleData
  facebook_ads: FacebookData
}

export interface ScoreBreakdown {
  volume: number
  sponsored: number
  diversity: number
  price_compression: number
}

export interface Metrics {
  total_ad_volume: number
  sponsored_ratio: number
  seller_count: number
  price_range_spread: number
}

export interface SearchResult {
  id: number
  keyword: string
  cleaned_keyword: string
  precision: string
  competition_score: number
  competition_label: string
  score_breakdown: ScoreBreakdown
  sources: Sources
  metrics: Metrics
  timestamp: string
}

export interface HistoryItem {
  id: number
  keyword: string
  cleaned_keyword: string
  precision: string
  competition_score: number
  competition_label: string
  created_at: string
}

export type Precision = 'quick' | 'standard' | 'deep'

export const SCORE_COLORS: Record<string, string> = {
  'Highly Competitive': '#ef4444',
  'High Competition':   '#f97316',
  'Moderate Competition': '#eab308',
  'Low Competition':    '#22c55e',
  'No Competition':     '#10b981',
}

export const SCORE_BG: Record<string, string> = {
  'Highly Competitive': 'bg-red-500/10 text-red-400 border-red-500/20',
  'High Competition':   'bg-orange-500/10 text-orange-400 border-orange-500/20',
  'Moderate Competition': 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  'Low Competition':    'bg-green-500/10 text-green-400 border-green-500/20',
  'No Competition':     'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
}
