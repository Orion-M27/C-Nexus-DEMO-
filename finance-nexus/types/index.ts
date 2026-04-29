export type AssetType = "stock" | "crypto" | "forex" | "commodity" | "index";

export type SentimentType = "BULLISH" | "BEARISH" | "NEUTRAL";

export type SignalType =
  | "STRONG_BUY"
  | "BUY"
  | "NEUTRAL"
  | "SELL"
  | "STRONG_SELL";

export type ImpactLevel = "HIGH" | "MEDIUM" | "LOW";

export interface OHLCV {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface SparklinePoint {
  time: number;
  value: number;
}

export interface Asset {
  symbol: string;
  name: string;
  type: AssetType;
  exchange: string;
  price: number;
  change24h: number;
  changePercent24h: number;
  volume24h: number;
  marketCap?: number;
  sparkline: SparklinePoint[];
  sentiment: SentimentType;
  sentimentScore: number; // 0-100
}

export interface NewsItem {
  id: string;
  headline: string;
  source: string;
  time: string;
  impact: ImpactLevel;
  asset?: string;
  url?: string;
  sentiment: SentimentType;
}

export interface TechnicalSignals {
  rsi: number;
  rsiSignal: "OVERSOLD" | "OVERBOUGHT" | "NEUTRAL";
  macdCross: boolean;
  macdValue: number;
  macdSignal: number;
  ema20: number;
  ema50: number;
  emaSignal: "BULLISH_CROSS" | "BEARISH_CROSS" | "NEUTRAL";
}

export interface MacroData {
  cpi: number;
  interestRate: number;
  gdpGrowth: number;
  unemployment: number;
}

export interface FactorBreakdown {
  technical: {
    score: number;
    weight: number;
    checks: { label: string; passed: boolean; description: string }[];
  };
  news: {
    score: number;
    weight: number;
    checks: { label: string; passed: boolean; description: string }[];
  };
  macro: {
    score: number;
    weight: number;
    checks: { label: string; passed: boolean; description: string }[];
  };
}

export interface SignalResult {
  signal: SignalType;
  confidence: number; // 0-100
  breakdown: FactorBreakdown;
  timestamp: string;
}

export interface PortfolioPosition {
  asset: Asset;
  quantity: number;
  avgCost: number;
  currentValue: number;
  pnl: number;
  pnlPercent: number;
  allocation: number; // percentage of portfolio
}

export interface TradeJournalEntry {
  id: string;
  date: string;
  asset: string;
  signal: SignalType;
  entryPrice: number;
  exitPrice: number;
  pnlPercent: number;
  outcome: "WIN" | "LOSS" | "OPEN";
  aiAccuracy: number;
  confidence: number;
}

export interface PerformanceDataPoint {
  date: string;
  portfolioReturn: number;
  benchmarkReturn: number;
  aiSignalReturn: number;
}

export interface HeatmapAsset {
  symbol: string;
  name: string;
  changePercent: number;
  marketCapWeight: number; // 1–4 (larger = bigger tile)
  type: string;
}

export interface SettingsState {
  priceAlerts: boolean;
  signalNotifications: boolean;
  newsAlerts: boolean;
  soundEnabled: boolean;
  refreshInterval: number; // seconds
  defaultTimeframe: string;
  currency: string;
}
