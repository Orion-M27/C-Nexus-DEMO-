import {
  Asset,
  OHLCV,
  NewsItem,
  TradeJournalEntry,
  PerformanceDataPoint,
  MacroData,
  SparklinePoint,
  HeatmapAsset,
} from "@/types";

// ─── Price Simulation ────────────────────────────────────────────────
function randomWalk(start: number, steps: number, volatility: number): number[] {
  const prices = [start];
  for (let i = 1; i < steps; i++) {
    const change = (Math.random() - 0.48) * volatility;
    prices.push(Math.max(prices[i - 1] * (1 + change), 0.01));
  }
  return prices;
}

function generateSparkline(basePrice: number, volatility: number): SparklinePoint[] {
  const prices = randomWalk(basePrice * 0.95, 30, volatility * 0.02);
  const now = Date.now();
  return prices.map((v, i) => ({
    time: now - (30 - i) * 60 * 60 * 1000,
    value: v,
  }));
}

// ─── OHLCV Generator ─────────────────────────────────────────────────
export function generateOHLCV(
  basePrice: number,
  days: number = 180,
  volatility: number = 0.02
): OHLCV[] {
  const data: OHLCV[] = [];
  let price = basePrice;
  const now = Math.floor(Date.now() / 1000);

  for (let i = days; i >= 0; i--) {
    const time = now - i * 86400;
    const open = price;
    const change = (Math.random() - 0.48) * volatility;
    const close = Math.max(open * (1 + change), 0.01);
    const high = Math.max(open, close) * (1 + Math.random() * 0.015);
    const low = Math.min(open, close) * (1 - Math.random() * 0.015);
    const volume = Math.floor(Math.random() * 5000000 + 1000000);

    data.push({ time, open, high, low, close, volume });
    price = close;
  }
  return data;
}

// ─── Assets ──────────────────────────────────────────────────────────
export const ASSETS: Asset[] = [
  {
    symbol: "TSLA",
    name: "Tesla Inc.",
    type: "stock",
    exchange: "NASDAQ",
    price: 247.83,
    change24h: 8.42,
    changePercent24h: 3.52,
    volume24h: 118_500_000,
    marketCap: 788_000_000_000,
    sparkline: generateSparkline(247.83, 247.83),
    sentiment: "BULLISH",
    sentimentScore: 72,
  },
  {
    symbol: "BTC",
    name: "Bitcoin",
    type: "crypto",
    exchange: "CRYPTO",
    price: 67_420.5,
    change24h: -1_230.4,
    changePercent24h: -1.79,
    volume24h: 28_900_000_000,
    marketCap: 1_320_000_000_000,
    sparkline: generateSparkline(67420.5, 67420.5),
    sentiment: "NEUTRAL",
    sentimentScore: 51,
  },
  {
    symbol: "XAU/USD",
    name: "Gold Spot",
    type: "commodity",
    exchange: "COMEX",
    price: 2_341.7,
    change24h: 18.3,
    changePercent24h: 0.79,
    volume24h: 42_000_000,
    sparkline: generateSparkline(2341.7, 2341.7),
    sentiment: "BULLISH",
    sentimentScore: 68,
  },
  {
    symbol: "SET",
    name: "SET Index",
    type: "index",
    exchange: "SET",
    price: 1_387.42,
    change24h: -12.8,
    changePercent24h: -0.93,
    volume24h: 55_300_000_000,
    sparkline: generateSparkline(1387.42, 1387.42),
    sentiment: "BEARISH",
    sentimentScore: 38,
  },
  {
    symbol: "ETH",
    name: "Ethereum",
    type: "crypto",
    exchange: "CRYPTO",
    price: 3_541.22,
    change24h: 124.88,
    changePercent24h: 3.66,
    volume24h: 14_200_000_000,
    marketCap: 425_000_000_000,
    sparkline: generateSparkline(3541.22, 3541.22),
    sentiment: "BULLISH",
    sentimentScore: 79,
  },
  {
    symbol: "EUR/USD",
    name: "Euro / US Dollar",
    type: "forex",
    exchange: "FX",
    price: 1.0872,
    change24h: -0.0031,
    changePercent24h: -0.28,
    volume24h: 3_200_000_000,
    sparkline: generateSparkline(1.0872, 1.0872),
    sentiment: "BEARISH",
    sentimentScore: 44,
  },
  {
    symbol: "AAPL",
    name: "Apple Inc.",
    type: "stock",
    exchange: "NASDAQ",
    price: 189.42,
    change24h: 2.17,
    changePercent24h: 1.16,
    volume24h: 62_800_000,
    marketCap: 2_920_000_000_000,
    sparkline: generateSparkline(189.42, 189.42),
    sentiment: "BULLISH",
    sentimentScore: 65,
  },
  {
    symbol: "SPX",
    name: "S&P 500",
    type: "index",
    exchange: "NYSE",
    price: 5_248.3,
    change24h: 31.8,
    changePercent24h: 0.61,
    volume24h: 4_800_000_000,
    sparkline: generateSparkline(5248.3, 5248.3),
    sentiment: "BULLISH",
    sentimentScore: 61,
  },
];

// ─── News ─────────────────────────────────────────────────────────────
export const NEWS_FEED: NewsItem[] = [
  {
    id: "n1",
    headline: "Fed Signals Potential Rate Cut in Q3 2025 Amid Cooling Inflation",
    source: "Bloomberg",
    time: "2m ago",
    impact: "HIGH",
    asset: "SPX",
    sentiment: "BULLISH",
  },
  {
    id: "n2",
    headline: "Tesla Deliveries Surpass Analyst Estimates for Q1, Shares Jump",
    source: "Reuters",
    time: "15m ago",
    impact: "HIGH",
    asset: "TSLA",
    sentiment: "BULLISH",
  },
  {
    id: "n3",
    headline: "Bitcoin Faces Resistance at $68K; Whale Activity Signals Accumulation",
    source: "CoinDesk",
    time: "28m ago",
    impact: "MEDIUM",
    asset: "BTC",
    sentiment: "NEUTRAL",
  },
  {
    id: "n4",
    headline: "Gold Holds Near Record Highs as Safe-Haven Demand Persists",
    source: "Kitco",
    time: "45m ago",
    impact: "MEDIUM",
    asset: "XAU/USD",
    sentiment: "BULLISH",
  },
  {
    id: "n5",
    headline: "EU Inflation Data Misses Expectations, EUR/USD Dips Below 1.09",
    source: "ForexLive",
    time: "1h ago",
    impact: "HIGH",
    asset: "EUR/USD",
    sentiment: "BEARISH",
  },
  {
    id: "n6",
    headline: "Apple Vision Pro Sales Disappoint in Q1; Analysts Revise Targets",
    source: "CNBC",
    time: "2h ago",
    impact: "MEDIUM",
    asset: "AAPL",
    sentiment: "BEARISH",
  },
  {
    id: "n7",
    headline: "SET Index Pressured by Foreign Fund Outflows Amid EM Risks",
    source: "Bangkok Post",
    time: "3h ago",
    impact: "MEDIUM",
    asset: "SET",
    sentiment: "BEARISH",
  },
  {
    id: "n8",
    headline: "Ethereum Network Completes Major Upgrade, DeFi Activity Spikes",
    source: "The Block",
    time: "4h ago",
    impact: "LOW",
    asset: "ETH",
    sentiment: "BULLISH",
  },
];

// ─── Macro Data ───────────────────────────────────────────────────────
export const MACRO_DATA: MacroData = {
  cpi: 3.2,
  interestRate: 5.25,
  gdpGrowth: 2.1,
  unemployment: 3.8,
};

// ─── Trade Journal ─────────────────────────────────────────────────────
export const TRADE_JOURNAL: TradeJournalEntry[] = [
  { id: "t1", date: "2025-03-28", asset: "TSLA", signal: "BUY", entryPrice: 225.4, exitPrice: 247.83, pnlPercent: 9.95, outcome: "WIN", aiAccuracy: 78, confidence: 85 },
  { id: "t2", date: "2025-03-20", asset: "BTC", signal: "STRONG_BUY", entryPrice: 62100, exitPrice: 67420, pnlPercent: 8.57, outcome: "WIN", aiAccuracy: 91, confidence: 92 },
  { id: "t3", date: "2025-03-15", asset: "ETH", signal: "SELL", entryPrice: 3800, exitPrice: 3541, pnlPercent: 6.81, outcome: "WIN", aiAccuracy: 83, confidence: 76 },
  { id: "t4", date: "2025-03-10", asset: "XAU/USD", signal: "BUY", entryPrice: 2180, exitPrice: 2341.7, pnlPercent: 7.42, outcome: "WIN", aiAccuracy: 89, confidence: 88 },
  { id: "t5", date: "2025-03-05", asset: "AAPL", signal: "SELL", entryPrice: 192, exitPrice: 189.42, pnlPercent: 1.34, outcome: "WIN", aiAccuracy: 72, confidence: 68 },
  { id: "t6", date: "2025-02-28", asset: "EUR/USD", signal: "STRONG_SELL", entryPrice: 1.095, exitPrice: 1.0872, pnlPercent: 0.71, outcome: "WIN", aiAccuracy: 66, confidence: 71 },
  { id: "t7", date: "2025-02-20", asset: "SPX", signal: "BUY", entryPrice: 5100, exitPrice: 4980, pnlPercent: -2.35, outcome: "LOSS", aiAccuracy: 42, confidence: 55 },
  { id: "t8", date: "2025-02-12", asset: "BTC", signal: "BUY", entryPrice: 63500, exitPrice: 67420, pnlPercent: 6.17, outcome: "WIN", aiAccuracy: 88, confidence: 81 },
  { id: "t9", date: "2025-02-05", asset: "TSLA", signal: "STRONG_BUY", entryPrice: 210, exitPrice: 225.4, pnlPercent: 7.33, outcome: "WIN", aiAccuracy: 90, confidence: 89 },
  { id: "t10", date: "2025-01-28", asset: "ETH", signal: "BUY", entryPrice: 3100, exitPrice: 3541, pnlPercent: 14.22, outcome: "WIN", aiAccuracy: 93, confidence: 87 },
];

// ─── Performance Data ─────────────────────────────────────────────────
export function generatePerformanceData(): PerformanceDataPoint[] {
  const data: PerformanceDataPoint[] = [];
  let portfolio = 0;
  let benchmark = 0;
  let ai = 0;
  const now = new Date();

  for (let i = 180; i >= 0; i -= 7) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    portfolio += (Math.random() - 0.42) * 2.5;
    benchmark += (Math.random() - 0.46) * 1.8;
    ai += (Math.random() - 0.38) * 3.2;

    data.push({
      date: d.toISOString().split("T")[0],
      portfolioReturn: parseFloat(portfolio.toFixed(2)),
      benchmarkReturn: parseFloat(benchmark.toFixed(2)),
      aiSignalReturn: parseFloat(ai.toFixed(2)),
    });
  }
  return data;
}

// ─── Portfolio Positions ──────────────────────────────────────────────
export const PORTFOLIO_POSITIONS = [
  { symbol: "BTC", allocation: 35, value: 28420 },
  { symbol: "TSLA", allocation: 25, value: 20300 },
  { symbol: "ETH", allocation: 18, value: 14616 },
  { symbol: "XAU/USD", allocation: 12, value: 9744 },
  { symbol: "AAPL", allocation: 7, value: 5684 },
  { symbol: "Other", allocation: 3, value: 2436 },
];

// ─── Market Summary Stats ─────────────────────────────────────────────
export const MARKET_SUMMARY_STATS = [
  { label: "Total Mkt Cap", value: "$2.84T", change: "+1.2%", up: true },
  { label: "24h Volume", value: "$142.6B", change: "+8.4%", up: true },
  { label: "BTC Dominance", value: "52.4%", change: "-0.3%", up: false },
  { label: "Fear & Greed", value: "72", sublabel: "Greed", up: true },
  { label: "VIX", value: "14.2", change: "-3.8%", up: false },
  { label: "Active Assets", value: "8", sublabel: "tracked", up: true },
];

// ─── Heatmap Assets ───────────────────────────────────────────────────

export const HEATMAP_ASSETS: HeatmapAsset[] = [
  // Large caps
  { symbol: "BTC",     name: "Bitcoin",        changePercent: -1.79, marketCapWeight: 4, type: "crypto" },
  { symbol: "AAPL",   name: "Apple",           changePercent:  1.16, marketCapWeight: 4, type: "stock"  },
  { symbol: "TSLA",   name: "Tesla",           changePercent:  3.52, marketCapWeight: 3, type: "stock"  },
  { symbol: "ETH",    name: "Ethereum",        changePercent:  3.66, marketCapWeight: 3, type: "crypto" },
  { symbol: "NVDA",   name: "Nvidia",          changePercent:  4.83, marketCapWeight: 3, type: "stock"  },
  { symbol: "MSFT",   name: "Microsoft",       changePercent:  0.54, marketCapWeight: 3, type: "stock"  },
  { symbol: "SPX",    name: "S&P 500",         changePercent:  0.61, marketCapWeight: 3, type: "index"  },
  { symbol: "XAU/USD",name: "Gold",            changePercent:  0.79, marketCapWeight: 2, type: "commodity" },
  // Mid caps
  { symbol: "AMZN",   name: "Amazon",          changePercent:  2.14, marketCapWeight: 2, type: "stock"  },
  { symbol: "META",   name: "Meta",            changePercent: -0.88, marketCapWeight: 2, type: "stock"  },
  { symbol: "SOL",    name: "Solana",          changePercent:  5.22, marketCapWeight: 2, type: "crypto" },
  { symbol: "BNB",    name: "BNB",             changePercent: -0.43, marketCapWeight: 2, type: "crypto" },
  { symbol: "EUR/USD",name: "Euro",            changePercent: -0.28, marketCapWeight: 2, type: "forex"  },
  { symbol: "GOOGL",  name: "Alphabet",        changePercent:  1.77, marketCapWeight: 2, type: "stock"  },
  { symbol: "JPY/USD",name: "Yen",             changePercent: -1.02, marketCapWeight: 1, type: "forex"  },
  { symbol: "GBP/USD",name: "Pound",           changePercent:  0.38, marketCapWeight: 1, type: "forex"  },
  // Small tiles
  { symbol: "XRP",    name: "Ripple",          changePercent: -3.14, marketCapWeight: 1, type: "crypto" },
  { symbol: "DOGE",   name: "Dogecoin",        changePercent:  6.91, marketCapWeight: 1, type: "crypto" },
  { symbol: "ADA",    name: "Cardano",         changePercent: -4.22, marketCapWeight: 1, type: "crypto" },
  { symbol: "SET",    name: "SET Index",       changePercent: -0.93, marketCapWeight: 1, type: "index"  },
  { symbol: "NIKKEI", name: "Nikkei 225",      changePercent:  1.44, marketCapWeight: 1, type: "index"  },
  { symbol: "WTI",    name: "Crude Oil",       changePercent: -2.36, marketCapWeight: 1, type: "commodity" },
  { symbol: "AGG",    name: "US Bonds",        changePercent:  0.12, marketCapWeight: 1, type: "index"  },
  { symbol: "AVAX",   name: "Avalanche",       changePercent:  7.44, marketCapWeight: 1, type: "crypto" },
];

// ─── Top Movers (derived at runtime so snapshot is stable) ───────────
export const TOP_GAINERS = [...HEATMAP_ASSETS]
  .filter((a) => a.changePercent > 0)
  .sort((a, b) => b.changePercent - a.changePercent)
  .slice(0, 5);

export const TOP_LOSERS = [...HEATMAP_ASSETS]
  .filter((a) => a.changePercent < 0)
  .sort((a, b) => a.changePercent - b.changePercent)
  .slice(0, 5);
