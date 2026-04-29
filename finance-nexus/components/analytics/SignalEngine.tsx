"use client";

import { SignalResult, SignalType } from "@/types";
import { CircularProgress } from "@/components/ui/CircularProgress";
import { CheckCircle2, XCircle, RefreshCw, Zap, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSignal } from "@/hooks/useSignal";

const SIGNAL_CONFIG: Record<
  SignalType,
  { label: string; short: string; colorClass: string; bgClass: string; borderClass: string }
> = {
  STRONG_BUY: {
    label: "STRONG BUY",
    short: "SB",
    colorClass: "text-[var(--accent-green)]",
    bgClass: "bg-[var(--accent-green)]/10",
    borderClass: "border-[var(--accent-green)]/30",
  },
  BUY: {
    label: "BUY",
    short: "B",
    colorClass: "text-[#6bc99a]",
    bgClass: "bg-[#6bc99a]/10",
    borderClass: "border-[#6bc99a]/30",
  },
  NEUTRAL: {
    label: "NEUTRAL",
    short: "N",
    colorClass: "text-[#d4af37]",
    bgClass: "bg-[#d4af37]/10",
    borderClass: "border-[#d4af37]/30",
  },
  SELL: {
    label: "SELL",
    short: "S",
    colorClass: "text-[var(--accent-red)]",
    bgClass: "bg-[var(--accent-red)]/10",
    borderClass: "border-[var(--accent-red)]/30",
  },
  STRONG_SELL: {
    label: "STRONG SELL",
    short: "SS",
    colorClass: "text-[#c0392b]",
    bgClass: "bg-[#c0392b]/10",
    borderClass: "border-[#c0392b]/30",
  },
};

function FactorSection({
  title,
  score,
  weight,
  checks,
  accent,
}: {
  title: string;
  score: number;
  weight: number;
  checks: { label: string; passed: boolean; description: string }[];
  accent: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
          {title}
        </span>
        <div className="flex items-center gap-2">
          <div className="h-1 w-12 rounded-full bg-[var(--bg-card)]">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${score}%`, backgroundColor: accent }}
            />
          </div>
          <span className="text-[11px] font-mono" style={{ color: accent }}>
            {score}%
          </span>
          <span className="text-[10px] text-[var(--text-muted)]">×{weight}%</span>
        </div>
      </div>
      <div className="space-y-1.5 mt-1">
        {checks.map((check) => (
          <div key={check.label} className="flex items-start gap-2.5 bg-[var(--bg-card)] p-2 rounded-md border border-[var(--border)]">
            {check.passed ? (
              <CheckCircle2 size={13} className="text-[var(--accent-green)] flex-shrink-0 mt-0.5" />
            ) : (
              <XCircle size={13} className="text-[var(--accent-red)] flex-shrink-0 mt-0.5" />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold text-[var(--text-primary)] leading-tight">
                {check.label}
              </p>
              <p className="text-[10px] text-[var(--text-muted)] mt-0.5 leading-snug truncate">
                {check.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface SignalEngineProps {
  symbol: string;
  basePrice: number;
}

export function SignalEngine({ symbol, basePrice }: SignalEngineProps) {
  const { signal, isLoading } = useSignal(symbol, basePrice);

  if (isLoading || !signal) {
    return (
      <div className="flex flex-col items-center gap-6 p-4">
        <div className="w-36 h-36 rounded-full animate-shimmer" />
        <div className="w-full space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="w-full h-4 rounded animate-shimmer" />
              <div className="w-4/5 h-3 rounded animate-shimmer" />
              <div className="w-3/4 h-3 rounded animate-shimmer" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const config = SIGNAL_CONFIG[signal.signal];

  return (
    <div className="flex flex-col gap-5 p-1">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Zap size={14} className="text-[#d4af37]" />
          <span className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
            AI Signal Engine
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent-green)] animate-pulse-dot" />
          <span className="text-[10px] text-[var(--text-muted)]">Live</span>
        </div>
      </div>

      {/* Confidence Ring */}
      <div className="flex justify-center">
        <CircularProgress value={signal.confidence} size={140} strokeWidth={10} />
      </div>

      {/* Signal Label */}
      <div
        className={cn(
          "text-center py-3 px-4 rounded-xl border-2 transition-all",
          config.bgClass,
          config.borderClass
        )}
      >
        <div className={cn("text-2xl font-black tracking-widest", config.colorClass)}>
          {config.label}
        </div>
        <div className="text-[10px] text-[var(--text-muted)] mt-0.5">
          {symbol} · {new Date(signal.timestamp).toLocaleTimeString()}
        </div>
      </div>

      {/* Disclaimer */}
      <div className="flex items-start gap-2 p-2.5 rounded-lg bg-[#d4af37]/5 border border-[#d4af37]/10">
        <AlertTriangle size={12} className="text-[#d4af37] flex-shrink-0 mt-0.5" />
        <p className="text-[10px] text-[#d4af37]/70 leading-relaxed">
          AI signal for informational purposes only. Not investment advice.
        </p>
      </div>

      {/* Factor Breakdown */}
      <div className="space-y-4">
        <h4 className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-widest border-b border-[var(--border)] pb-2">
          Confluence Breakdown
        </h4>
        <FactorSection
          title="Technical"
          score={signal.breakdown.technical.score}
          weight={signal.breakdown.technical.weight}
          checks={signal.breakdown.technical.checks}
          accent="#d4af37"
        />
        <FactorSection
          title="News & Sentiment"
          score={signal.breakdown.news.score}
          weight={signal.breakdown.news.weight}
          checks={signal.breakdown.news.checks}
          accent="#c9a84c"
        />
        <FactorSection
          title="Macro Economics"
          score={signal.breakdown.macro.score}
          weight={signal.breakdown.macro.weight}
          checks={signal.breakdown.macro.checks}
          accent="#b89e3a"
        />
      </div>
    </div>
  );
}
