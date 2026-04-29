"use client";

import { useRef } from "react";
import { AllocationChart } from "@/components/portfolio/AllocationChart";
import { PerformanceChart } from "@/components/portfolio/PerformanceChart";
import { TradeJournal } from "@/components/portfolio/TradeJournal";
import { PORTFOLIO_POSITIONS } from "@/lib/mock-data";
import {
  Briefcase,
  TrendingUp,
  Activity,
  Award,
  Zap,
  ArrowUpRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

const KPI_STATS = [
  {
    label: "Total Portfolio Value",
    value: "$81,200",
    change: "+$12,340",
    pct: "+17.9%",
    up: true,
    icon: Briefcase,
    accent: "text-[#d4af37]",
    bg: "bg-[#d4af37]/10",
    border: "border-[#d4af37]/15",
  },
  {
    label: "AI Signal Returns",
    value: "+34.2%",
    change: "vs Benchmark",
    pct: "+22.4%",
    up: true,
    icon: Zap,
    accent: "text-[#c9a84c]",
    bg: "bg-[#c9a84c]/10",
    border: "border-[#c9a84c]/15",
  },
  {
    label: "Sharpe Ratio",
    value: "2.14",
    change: "Risk-Adjusted",
    pct: "Excellent",
    up: true,
    icon: Activity,
    accent: "text-[#f5d76e]",
    bg: "bg-[#f5d76e]/10",
    border: "border-[#f5d76e]/15",
  },
  {
    label: "AI Win Rate",
    value: "90%",
    change: "9 of 10 Signals",
    pct: "Top Tier",
    up: true,
    icon: Award,
    accent: "text-[var(--accent-green)]",
    bg: "bg-[var(--accent-green)]/10",
    border: "border-[var(--accent-green)]/15",
  },
];

export default function PortfolioPage() {
  const totalValue = PORTFOLIO_POSITIONS.reduce((s, p) => s + p.value, 0);
  const exportRef = useRef<(() => void) | null>(null);

  return (
    <div className="p-4 sm:p-8 space-y-8 max-w-screen-2xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Briefcase size={20} className="text-[#d4af37]" />
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">
              Portfolio & Performance
            </h1>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">
            AI signal track record · Historical returns · Asset allocation
          </p>
        </div>
        <div className="text-right">
          <div className="text-[11px] text-[var(--text-muted)]">Total Value</div>
          <div className="text-2xl font-bold font-mono text-[var(--text-primary)]">
            ${totalValue.toLocaleString()}
          </div>
          <div className="flex items-center gap-1 justify-end text-[var(--accent-green)] text-xs font-medium">
            <ArrowUpRight size={12} />
            +17.9% All Time
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {KPI_STATS.map(({ label, value, change, pct, up, icon: Icon, accent, bg, border }) => (
          <div key={label} className={cn("card p-4 border", border)}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] text-[var(--text-muted)] uppercase tracking-wider">
                {label}
              </span>
              <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center", bg)}>
                <Icon size={13} className={accent} />
              </div>
            </div>
            <div className={cn("text-2xl font-bold font-mono", accent)}>{value}</div>
            <div className="flex items-center justify-between mt-1.5">
              <span className="text-[10px] text-[var(--text-muted)]">{change}</span>
              <span
                className={`text-[10px] font-medium ${up ? "text-[var(--accent-green)]" : "text-[var(--accent-red)]"}`}
              >
                {pct}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Allocation */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-1">
            <Activity size={14} className="text-[#d4af37]" />
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Asset Allocation
            </h3>
          </div>
          <p className="text-[11px] text-[var(--text-muted)] mb-4">
            Current portfolio distribution
          </p>
          <AllocationChart />
          {/* Allocation Breakdown */}
          <div className="mt-3 space-y-1.5">
            {PORTFOLIO_POSITIONS.map((p, i) => {
              const colors = [
                "#d4af37", "#c9a84c", "#b89e3a", "#f5d76e", "#a08520", "#8a7a50",
              ];
              return (
                <div key={p.symbol} className="flex items-center gap-2">
                  <div
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: colors[i] }}
                  />
                  <span className="text-[11px] font-mono text-[var(--text-secondary)] w-16">
                    {p.symbol}
                  </span>
                  <div className="flex-1 h-1 rounded-full bg-[var(--bg-card)]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${p.allocation}%`,
                        backgroundColor: colors[i],
                        opacity: 0.7,
                      }}
                    />
                  </div>
                  <span className="text-[11px] font-mono text-[var(--text-muted)] w-8 text-right">
                    {p.allocation}%
                  </span>
                  <span className="text-[11px] font-mono text-[var(--text-secondary)] w-16 text-right">
                    ${p.value.toLocaleString()}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Performance */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp size={14} className="text-[#c9a84c]" />
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Performance History
            </h3>
          </div>
          <p className="text-[11px] text-[var(--text-muted)] mb-4">
            AI Signals vs Portfolio vs Benchmark · 6 Month
          </p>
          <PerformanceChart />
        </div>
      </div>

      {/* Trade Journal */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="flex items-center gap-2">
              <Zap size={14} className="text-[#d4af37]" />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                AI Trade Journal
              </h3>
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
              Historical AI recommendations vs actual market outcomes
            </p>
          </div>
          <button
            onClick={() => exportRef.current?.()}
            className="text-[11px] text-[#d4af37] hover:text-[#f5d76e] transition-colors flex items-center gap-1"
          >
            Export CSV
            <ArrowUpRight size={11} />
          </button>
        </div>
        <TradeJournal onExportReady={(fn) => { exportRef.current = fn; }} />
      </div>
    </div>
  );
}
