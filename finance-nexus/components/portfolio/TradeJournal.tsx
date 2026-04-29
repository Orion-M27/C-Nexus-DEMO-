"use client";

import { useEffect, useCallback } from "react";
import { TRADE_JOURNAL } from "@/lib/mock-data";
import { TradeJournalEntry, SignalType } from "@/types";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

const SIGNAL_LABELS: Record<SignalType, { label: string; color: string; bg: string; border: string }> = {
  STRONG_BUY: { label: "STRONG BUY", color: "text-[var(--accent-green)]", bg: "bg-[var(--accent-green)]/10", border: "border-[var(--accent-green)]/20" },
  BUY: { label: "BUY", color: "text-[#6bc99a]", bg: "bg-[#6bc99a]/10", border: "border-[#6bc99a]/20" },
  NEUTRAL: { label: "NEUTRAL", color: "text-[#d4af37]", bg: "bg-[#d4af37]/10", border: "border-[#d4af37]/20" },
  SELL: { label: "SELL", color: "text-[var(--accent-red)]", bg: "bg-[var(--accent-red)]/10", border: "border-[var(--accent-red)]/20" },
  STRONG_SELL: { label: "STRONG SELL", color: "text-[#c0392b]", bg: "bg-[#c0392b]/10", border: "border-[#c0392b]/20" },
};

function OutcomeBadge({ outcome }: { outcome: TradeJournalEntry["outcome"] }) {
  if (outcome === "WIN")
    return (
      <span className="inline-flex items-center justify-center gap-1 text-[10px] min-w-[52px] px-2 py-1 rounded-md bg-[var(--accent-green)]/10 text-[var(--accent-green)] border border-[var(--accent-green)]/25 font-semibold tracking-wide">
        <TrendingUp size={9} /> WIN
      </span>
    );
  if (outcome === "LOSS")
    return (
      <span className="inline-flex items-center justify-center gap-1 text-[10px] min-w-[52px] px-2 py-1 rounded-md bg-[var(--accent-red)]/10 text-[var(--accent-red)] border border-[var(--accent-red)]/25 font-semibold tracking-wide">
        <TrendingDown size={9} /> LOSS
      </span>
    );
  return (
    <span className="inline-flex items-center justify-center gap-1 text-[10px] min-w-[52px] px-2 py-1 rounded-md bg-[#d4af37]/10 text-[#d4af37] border border-[#d4af37]/25 font-semibold tracking-wide">
      <Minus size={9} /> OPEN
    </span>
  );
}

function SignalChip({ signal }: { signal: SignalType }) {
  const s = SIGNAL_LABELS[signal];
  return (
    <span className={cn("inline-flex items-center text-[9px] px-2 py-0.5 rounded border font-bold uppercase tracking-widest", s.color, s.bg, s.border)}>
      {s.label}
    </span>
  );
}

interface TradeJournalProps {
  onExportReady?: (exportFn: () => void) => void;
}

export function TradeJournal({ onExportReady }: TradeJournalProps) {
  const winCount = TRADE_JOURNAL.filter((t) => t.outcome === "WIN").length;
  const winRate = (winCount / TRADE_JOURNAL.length) * 100;
  const avgConfidence =
    TRADE_JOURNAL.reduce((s, t) => s + t.confidence, 0) / TRADE_JOURNAL.length;
  const avgAccuracy =
    TRADE_JOURNAL.reduce((s, t) => s + t.aiAccuracy, 0) / TRADE_JOURNAL.length;

  const handleExport = useCallback(() => {
    const headers = ["Date", "Asset", "Signal", "Entry Price", "Exit Price", "P&L %", "Confidence", "AI Accuracy", "Outcome"];
    const rows = TRADE_JOURNAL.map((t) => [
      t.date,
      t.asset,
      t.signal,
      t.entryPrice.toFixed(2),
      t.exitPrice.toFixed(2),
      t.pnlPercent.toFixed(2) + "%",
      t.confidence + "%",
      t.aiAccuracy + "%",
      t.outcome,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ai-trade-journal-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }, []);

  // Register export function with parent
  useEffect(() => {
    onExportReady?.(handleExport);
  }, [onExportReady, handleExport]);

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          {
            label: "Win Rate",
            value: `${winRate.toFixed(0)}%`,
            color: "text-[var(--accent-green)]",
            glow: "shadow-[0_0_24px_rgba(76,175,125,0.07)]",
            accent: "border-t-[var(--accent-green)]/40",
            icon: "▲",
          },
          {
            label: "Avg Confidence",
            value: `${avgConfidence.toFixed(0)}%`,
            color: "text-[#d4af37]",
            glow: "shadow-[0_0_24px_rgba(212,175,55,0.07)]",
            accent: "border-t-[#d4af37]/40",
            icon: "◈",
          },
          {
            label: "AI Accuracy",
            value: `${avgAccuracy.toFixed(0)}%`,
            color: "text-[#c9a84c]",
            glow: "shadow-[0_0_24px_rgba(201,168,76,0.07)]",
            accent: "border-t-[#c9a84c]/40",
            icon: "✦",
          },
        ].map(({ label, value, color, glow, accent, icon }) => (
          <div
            key={label}
            className={cn(
              "text-center p-4 rounded-xl bg-gradient-to-b from-[var(--bg-card-hover)] to-[var(--bg-card)] border border-[var(--border)] border-t-2 transition-all duration-200 hover:-translate-y-0.5",
              accent,
              glow
            )}
          >
            <div className={cn("text-2xl font-black font-mono", color)}>{value}</div>
            <div className="text-[9px] text-[var(--text-muted)] mt-1.5 uppercase tracking-widest">
              <span className="mr-1 opacity-50">{icon}</span>
              {label}
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[var(--bg-secondary)] border-b border-[var(--border)]">
              {["Date", "Asset", "Signal", "Entry", "Exit", "P&L", "Confidence", "Outcome"].map(
                (h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest whitespace-nowrap"
                  >
                    {h}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody>
            {TRADE_JOURNAL.map((trade, i) => {
              const positive = trade.pnlPercent >= 0;
              const isWin = trade.outcome === "WIN";
              const isLoss = trade.outcome === "LOSS";
              return (
                <tr
                  key={trade.id}
                  className={cn(
                    "border-b border-[var(--border)] border-l-2 transition-all duration-150 group",
                    i % 2 === 1 ? "bg-[var(--bg-card)]/30" : "",
                    isWin
                      ? "border-l-[var(--accent-green)]/50 hover:bg-[var(--accent-green)]/[0.04]"
                      : isLoss
                      ? "border-l-[var(--accent-red)]/50 hover:bg-[var(--accent-red)]/[0.04]"
                      : "border-l-[#d4af37]/30 hover:bg-[#d4af37]/[0.03]"
                  )}
                >
                  <td className="px-4 py-3.5 font-mono text-[var(--text-muted)] whitespace-nowrap text-xs">
                    {trade.date}
                  </td>
                  <td className="px-4 py-3.5 font-mono font-bold text-[var(--text-primary)] text-sm group-hover:text-[var(--text-primary)] transition-colors">
                    {trade.asset}
                  </td>
                  <td className="px-4 py-3.5">
                    <SignalChip signal={trade.signal} />
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[var(--text-secondary)] text-xs">
                    ${trade.entryPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[var(--text-secondary)] text-xs">
                    ${trade.exitPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                  </td>
                  <td
                    className={cn(
                      "px-4 py-3.5 font-mono font-bold text-sm",
                      positive ? "text-[var(--accent-green)]" : "text-[var(--accent-red)]"
                    )}
                  >
                    {positive ? "+" : ""}
                    {trade.pnlPercent.toFixed(2)}%
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="h-2 w-16 rounded-full bg-[var(--bg-card)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#d4af37] to-[#f5d76e] transition-all duration-500"
                          style={{ width: `${trade.confidence}%` }}
                        />
                      </div>
                      <span className="font-mono text-[var(--text-secondary)] text-xs w-8 text-right">
                        {trade.confidence}%
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <OutcomeBadge outcome={trade.outcome} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
