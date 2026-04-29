import {
  SignalResult,
  SignalType,
  TechnicalSignals,
  NewsItem,
  MacroData,
  FactorBreakdown,
} from "@/types";

// ─── Technical Score (40% weight) ────────────────────────────────────
function calculateTechnicalScore(signals: TechnicalSignals): {
  score: number;
  checks: { label: string; passed: boolean; description: string }[];
} {
  const checks = [
    {
      label: "RSI Oversold / Overbought",
      passed: signals.rsi < 35 || signals.rsiSignal === "OVERSOLD",
      description:
        signals.rsi < 30
          ? `RSI at ${signals.rsi.toFixed(1)} — Deep Oversold Zone`
          : signals.rsi < 35
          ? `RSI at ${signals.rsi.toFixed(1)} — Approaching Oversold`
          : `RSI at ${signals.rsi.toFixed(1)} — Neutral Zone`,
    },
    {
      label: "MACD Bullish Cross",
      passed: signals.macdCross && signals.macdValue > signals.macdSignal,
      description: signals.macdCross
        ? `MACD crossed above Signal (${signals.macdValue.toFixed(3)})`
        : `MACD below Signal — No Cross Detected`,
    },
    {
      label: "EMA 20 / 50 Alignment",
      passed: signals.emaSignal === "BULLISH_CROSS" || signals.ema20 > signals.ema50,
      description:
        signals.ema20 > signals.ema50
          ? `EMA20 (${signals.ema20.toFixed(2)}) > EMA50 (${signals.ema50.toFixed(2)}) — Bullish`
          : `EMA20 < EMA50 — Bearish Alignment`,
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const score = Math.round((passedCount / checks.length) * 100);
  return { score, checks };
}

// ─── News Score (40% weight) ──────────────────────────────────────────
const BULLISH_KEYWORDS = [
  "surge", "rally", "beat", "record", "upgrade", "bullish", "growth",
  "exceeds", "surpass", "positive", "strong", "high", "gain", "rise",
  "expansion", "recovery", "accumulation",
];
const BEARISH_KEYWORDS = [
  "crash", "plunge", "miss", "downgrade", "risk", "bearish", "decline",
  "fall", "drop", "loss", "weak", "cut", "pressure", "outflow", "slump",
  "disappoint", "struggle",
];

function calculateNewsScore(headlines: NewsItem[]): {
  score: number;
  checks: { label: string; passed: boolean; description: string }[];
} {
  const highImpact = headlines.filter((n) => n.impact === "HIGH");
  const bullishNews = headlines.filter((n) => {
    const text = n.headline.toLowerCase();
    return BULLISH_KEYWORDS.some((kw) => text.includes(kw));
  });
  const bearishNews = headlines.filter((n) => {
    const text = n.headline.toLowerCase();
    return BEARISH_KEYWORDS.some((kw) => text.includes(kw));
  });

  const sentimentBalance = bullishNews.length - bearishNews.length;
  const hasHighImpactBullish =
    highImpact.some((n) => n.sentiment === "BULLISH");
  const noHighImpactBearish =
    !highImpact.some((n) => n.sentiment === "BEARISH");

  const checks = [
    {
      label: "Positive News Sentiment",
      passed: sentimentBalance > 0,
      description: `${bullishNews.length} Bullish vs ${bearishNews.length} Bearish headlines`,
    },
    {
      label: "High-Impact Bullish Event",
      passed: hasHighImpactBullish,
      description: hasHighImpactBullish
        ? "HIGH impact positive catalyst detected"
        : "No high-impact bullish catalysts found",
    },
    {
      label: "No Crash-Risk Headlines",
      passed: noHighImpactBearish,
      description: noHighImpactBearish
        ? "No HIGH impact bearish events"
        : "HIGH impact bearish event detected — risk elevated",
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const score = Math.round((passedCount / checks.length) * 100);
  return { score, checks };
}

// ─── Macro Score (20% weight) ─────────────────────────────────────────
function calculateMacroScore(macro: MacroData): {
  score: number;
  checks: { label: string; passed: boolean; description: string }[];
} {
  const checks = [
    {
      label: "CPI Within Target Range",
      passed: macro.cpi < 4.0,
      description: `CPI at ${macro.cpi}% — ${macro.cpi < 2.5 ? "Below Target" : macro.cpi < 4.0 ? "Near Target" : "Above Target"}`,
    },
    {
      label: "Interest Rate Stability",
      passed: macro.interestRate <= 5.5,
      description: `Fed Funds Rate: ${macro.interestRate}% — ${macro.interestRate <= 5.5 ? "Manageable" : "Restrictive"}`,
    },
    {
      label: "GDP Growth Positive",
      passed: macro.gdpGrowth > 1.5,
      description: `GDP Growth: +${macro.gdpGrowth}% — ${macro.gdpGrowth > 2.5 ? "Strong" : "Moderate"}`,
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const score = Math.round((passedCount / checks.length) * 100);
  return { score, checks };
}

// ─── Signal Label Mapper ──────────────────────────────────────────────
function scoreToSignal(weightedScore: number): SignalType {
  if (weightedScore >= 80) return "STRONG_BUY";
  if (weightedScore >= 60) return "BUY";
  if (weightedScore >= 40) return "NEUTRAL";
  if (weightedScore >= 20) return "SELL";
  return "STRONG_SELL";
}

// ─── Main Compute ─────────────────────────────────────────────────────
export function computeSignal(
  technicalSignals: TechnicalSignals,
  headlines: NewsItem[],
  macro: MacroData
): SignalResult {
  const TECHNICAL_WEIGHT = 0.4;
  const NEWS_WEIGHT = 0.4;
  const MACRO_WEIGHT = 0.2;

  const technicalResult = calculateTechnicalScore(technicalSignals);
  const newsResult = calculateNewsScore(headlines);
  const macroResult = calculateMacroScore(macro);

  const weightedScore =
    technicalResult.score * TECHNICAL_WEIGHT +
    newsResult.score * NEWS_WEIGHT +
    macroResult.score * MACRO_WEIGHT;

  // Confidence adds a ±8 range variance to feel organic
  const baseConfidence = Math.round(weightedScore);
  const confidence = Math.min(
    99,
    Math.max(1, baseConfidence + Math.round((Math.random() - 0.5) * 8))
  );

  const breakdown: FactorBreakdown = {
    technical: {
      score: technicalResult.score,
      weight: 40,
      checks: technicalResult.checks,
    },
    news: {
      score: newsResult.score,
      weight: 40,
      checks: newsResult.checks,
    },
    macro: {
      score: macroResult.score,
      weight: 20,
      checks: macroResult.checks,
    },
  };

  return {
    signal: scoreToSignal(weightedScore),
    confidence,
    breakdown,
    timestamp: new Date().toISOString(),
  };
}

// ─── Generate Simulated Technical Signals ────────────────────────────
export function generateTechnicalSignals(basePrice: number): TechnicalSignals {
  const rsi = parseFloat((20 + Math.random() * 60).toFixed(1));
  const macdValue = parseFloat(((Math.random() - 0.4) * 5).toFixed(3));
  const macdSignal = parseFloat(((Math.random() - 0.5) * 4).toFixed(3));
  const ema20 = basePrice * (0.97 + Math.random() * 0.06);
  const ema50 = basePrice * (0.94 + Math.random() * 0.06);

  return {
    rsi,
    rsiSignal: rsi < 30 ? "OVERSOLD" : rsi > 70 ? "OVERBOUGHT" : "NEUTRAL",
    macdCross: Math.random() > 0.4,
    macdValue,
    macdSignal,
    ema20,
    ema50,
    emaSignal:
      ema20 > ema50 * 1.01
        ? "BULLISH_CROSS"
        : ema20 < ema50 * 0.99
        ? "BEARISH_CROSS"
        : "NEUTRAL",
  };
}
