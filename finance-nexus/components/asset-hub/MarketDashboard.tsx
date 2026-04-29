"use client";

import {
  MARKET_SUMMARY_STATS,
  HEATMAP_ASSETS,
  TOP_GAINERS,
  TOP_LOSERS,
} from "@/lib/mock-data";
import { NEWS_FEED } from "@/lib/mock-data";
import { HeatmapAsset } from "@/types";
import { SparklineChart } from "@/components/ui/SparklineChart";
import { cn } from "@/lib/utils";
import {
  BarChart2,
  Flame,
  TrendingUp,
  TrendingDown,
  Newspaper,
  ExternalLink,
} from "lucide-react";
import { useMemo } from "react";
import Link from "next/link";

// ─── Helpers ──────────────────────────────────────────────────────────

function pctColor(pct: number): string {
  if (pct <= -3) return "bg-red-900/80 hover:bg-red-900";
  if (pct < -1) return "bg-red-700/60 hover:bg-red-700/80";
  if (pct < 1) return "bg-[var(--bg-card-hover)] hover:bg-[var(--bg-secondary)]";
  if (pct < 3) return "bg-emerald-800/50 hover:bg-emerald-800/70";
  return "bg-emerald-700/70 hover:bg-emerald-700/90";
}

function pctTextColor(pct: number): string {
  if (pct <= -3) return "text-red-300";
  if (pct < -1) return "text-red-400";
  if (pct < 1) return "text-[var(--text-secondary)]";
  if (pct < 3) return "text-emerald-400";
  return "text-emerald-300";
}

// Weight → Tailwind col/row span classes (sm grid is auto)
function tileSpan(w: number) {
  if (w >= 4) return "col-span-2 row-span-2";
  if (w >= 3) return "col-span-2 row-span-1";
  if (w >= 2) return "col-span-1 row-span-1";
  return "col-span-1 row-span-1";
}

// ─── Section Header ───────────────────────────────────────────────────
function SectionHeader({
  icon: Icon,
  title,
  accent,
  badge,
}: {
  icon: React.ElementType;
  title: string;
  accent: string;
  badge?: string;
}) {
  return (
    <div className="flex items-center gap-2.5 mb-4">
      <div className={cn("w-0.5 h-4 rounded-full", accent)} />
      <Icon size={14} className="flex-shrink-0 text-[#d4af37]" />
      <h2 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest">
        {title}
      </h2>
      {badge && (
        <span className="ml-1 text-[9px] px-1.5 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border)] text-[var(--text-muted)] font-mono">
          {badge}
        </span>
      )}
    </div>
  );
}

// ─── 1. Market Summary Bar ────────────────────────────────────────────
function MarketSummaryBar() {
  return (
    <section>
      <SectionHeader icon={BarChart2} title="Market Summary" accent="bg-[#d4af37]" />
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {MARKET_SUMMARY_STATS.map(({ label, value, change, sublabel, up }) => (
          <div
            key={label}
            className="card px-4 py-3 flex flex-col gap-1.5 hover:shadow-[0_4px_20px_rgba(0,0,0,0.35)]"
          >
            <div className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-medium">
              {label}
            </div>
            <div className="text-lg font-black font-mono text-[var(--text-primary)] leading-none">
              {value}
            </div>
            {change && (
              <div
                className={cn(
                  "text-[11px] font-semibold font-mono flex items-center gap-1",
                  up ? "text-[var(--accent-green)]" : "text-[var(--accent-red)]"
                )}
              >
                {up ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                {change}
              </div>
            )}
            {sublabel && !change && (
              <div className="text-[11px] text-[var(--text-muted)]">{sublabel}</div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── 2. Market Heatmap ────────────────────────────────────────────────
function HeatmapTile({ asset }: { asset: HeatmapAsset }) {
  const pos = asset.changePercent >= 0;
  return (
    <Link
      href={`/analytics?symbol=${asset.symbol}`}
      className={cn(
        "rounded-xl p-2.5 flex flex-col justify-between cursor-pointer transition-all duration-150 border border-white/[0.04] hover:ring-1 hover:ring-[#d4af37]/30",
        tileSpan(asset.marketCapWeight),
        pctColor(asset.changePercent)
      )}
    >
      <div>
        <div className="font-mono font-bold text-[var(--text-primary)] text-[11px] leading-tight truncate">
          {asset.symbol}
        </div>
        <div
          className={cn(
            "text-[9px] truncate mt-0.5",
            asset.marketCapWeight >= 3 ? "block" : "hidden sm:block",
            "text-white/40"
          )}
        >
          {asset.name}
        </div>
      </div>
      <div
        className={cn(
          "font-mono font-bold leading-none mt-1",
          asset.marketCapWeight >= 3 ? "text-sm" : "text-[11px]",
          pctTextColor(asset.changePercent)
        )}
      >
        {pos ? "+" : ""}
        {asset.changePercent.toFixed(2)}%
      </div>
    </Link>
  );
}

function MarketHeatmap() {
  return (
    <section>
      <SectionHeader
        icon={Flame}
        title="Market Heatmap"
        accent="bg-[#c9a84c]"
        badge="24h % chg"
      />

      {/* Color legend */}
      <div className="flex items-center gap-3 mb-3 flex-wrap">
        {[
          { label: "< -3%", cls: "bg-red-900/80" },
          { label: "-3% to -1%", cls: "bg-red-700/60" },
          { label: "Flat", cls: "bg-[var(--bg-card-hover)]" },
          { label: "+1% to +3%", cls: "bg-emerald-800/50" },
          { label: "> +3%", cls: "bg-emerald-700/70" },
        ].map(({ label, cls }) => (
          <div key={label} className="flex items-center gap-1.5">
            <div className={cn("w-3 h-3 rounded-sm border border-white/10", cls)} />
            <span className="text-[10px] text-[var(--text-muted)]">{label}</span>
          </div>
        ))}
      </div>

      <div
        className="grid gap-1.5"
        style={{
          gridTemplateColumns: "repeat(auto-fill, minmax(80px, 1fr))",
          gridAutoRows: "56px",
        }}
      >
        {HEATMAP_ASSETS.map((asset) => (
          <HeatmapTile key={asset.symbol} asset={asset} />
        ))}
      </div>
    </section>
  );
}

// ─── 3. Top Movers ────────────────────────────────────────────────────
function MoverRow({
  asset,
  type,
}: {
  asset: HeatmapAsset;
  type: "gainer" | "loser";
}) {
  const pos = type === "gainer";
  // Minimal stable sparkline-like data (sine wave)
  const sparkData = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        time: Date.now() - (18 - i) * 3_600_000,
        value:
          100 +
          Math.sin((i / 17) * Math.PI * (pos ? 1 : -1)) * 8 +
          Math.random() * 3,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [asset.symbol]
  );

  return (
    <Link
      href={`/analytics?symbol=${asset.symbol}`}
      className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[var(--bg-card-hover)] transition-all duration-150 group border border-transparent hover:border-[var(--border)]"
    >
      {/* Avatar */}
      <div
        className={cn(
          "w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-bold border flex-shrink-0",
          pos
            ? "bg-[var(--accent-green)]/10 border-[var(--accent-green)]/20 text-[var(--accent-green)]"
            : "bg-[var(--accent-red)]/10 border-[var(--accent-red)]/20 text-[var(--accent-red)]"
        )}
      >
        {asset.symbol.slice(0, 2)}
      </div>

      {/* Symbol + name */}
      <div className="flex-1 min-w-0">
        <div className="font-mono font-bold text-[11px] text-[var(--text-primary)] leading-tight truncate">
          {asset.symbol}
        </div>
        <div className="text-[10px] text-[var(--text-muted)] truncate">{asset.name}</div>
      </div>

      {/* Sparkline */}
      <div className="opacity-70 flex-shrink-0">
        <SparklineChart data={sparkData} positive={pos} width={52} height={28} />
      </div>

      {/* % change */}
      <div
        className={cn(
          "font-mono font-bold text-sm flex-shrink-0 w-14 text-right",
          pos ? "text-[var(--accent-green)]" : "text-[var(--accent-red)]"
        )}
      >
        {pos ? "+" : ""}
        {asset.changePercent.toFixed(2)}%
      </div>
    </Link>
  );
}

function TopMovers() {
  return (
    <section>
      <SectionHeader icon={TrendingUp} title="Top Movers" accent="bg-[#d4af37]" badge="24h" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Gainers */}
        <div className="card p-0 overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border)] flex items-center gap-2 bg-[var(--accent-green)]/5">
            <TrendingUp size={13} className="text-[var(--accent-green)]" />
            <span className="text-[11px] font-bold text-[var(--accent-green)] uppercase tracking-widest">
              Top Gainers
            </span>
          </div>
          <div className="p-2 space-y-0.5">
            {TOP_GAINERS.map((a) => (
              <MoverRow key={a.symbol} asset={a} type="gainer" />
            ))}
          </div>
        </div>

        {/* Losers */}
        <div className="card p-0 overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border)] flex items-center gap-2 bg-[var(--accent-red)]/5">
            <TrendingDown size={13} className="text-[var(--accent-red)]" />
            <span className="text-[11px] font-bold text-[var(--accent-red)] uppercase tracking-widest">
              Top Losers
            </span>
          </div>
          <div className="p-2 space-y-0.5">
            {TOP_LOSERS.map((a) => (
              <MoverRow key={a.symbol} asset={a} type="loser" />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── 4. Compact News Feed ─────────────────────────────────────────────
const IMPACT_CONFIG = {
  HIGH: { label: "HIGH", cls: "bg-[var(--accent-red)]/10 text-[var(--accent-red)] border-[var(--accent-red)]/25" },
  MEDIUM: { label: "MED", cls: "bg-[#d4af37]/10 text-[#d4af37] border-[#d4af37]/25" },
  LOW: { label: "LOW", cls: "bg-[var(--accent-green)]/10 text-[var(--accent-green)] border-[var(--accent-green)]/25" },
};

function CompactNewsFeed() {
  const items = NEWS_FEED.slice(0, 6);
  return (
    <section>
      <SectionHeader
        icon={Newspaper}
        title="Recent News"
        accent="bg-[#c9a84c]"
        badge={`${items.length} latest`}
      />
      <div className="card p-0 divide-y divide-[var(--border)] overflow-hidden">
        {items.map((item) => {
          const cfg = IMPACT_CONFIG[item.impact];
          return (
            <div
              key={item.id}
              className="flex items-center gap-3 px-4 py-2.5 hover:bg-[var(--bg-card-hover)] transition-all duration-150 cursor-pointer group"
            >
              {/* Impact badge */}
              <span
                className={cn(
                  "text-[9px] px-1.5 py-0.5 rounded-md border font-bold uppercase tracking-wider flex-shrink-0 w-10 text-center",
                  cfg.cls
                )}
              >
                {cfg.label}
              </span>

              {/* Headline */}
              <p className="flex-1 text-[12px] text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors truncate">
                {item.headline}
              </p>

              {/* Meta */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-[10px] text-[#d4af37] font-semibold hidden sm:block">
                  {item.source}
                </span>
                <span className="text-[10px] text-[var(--text-muted)] hidden md:block">
                  {item.time}
                </span>
                {item.asset && (
                  <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-[var(--bg-card)] border border-[var(--border)] text-[var(--text-muted)] font-mono">
                    {item.asset}
                  </span>
                )}
                <ExternalLink
                  size={11}
                  className="text-[var(--text-muted)] opacity-0 group-hover:opacity-100 group-hover:text-[#d4af37] transition-all flex-shrink-0"
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ─── Main Export ──────────────────────────────────────────────────────
export function MarketDashboard() {
  return (
    <div className="space-y-10">
      {/* Subtle divider from Watchlist */}
      <div className="h-px bg-gradient-to-r from-transparent via-[var(--border-strong)] to-transparent" />

      <MarketSummaryBar />

      <div className="h-px bg-gradient-to-r from-transparent via-[var(--border)] to-transparent" />

      <MarketHeatmap />

      <div className="h-px bg-gradient-to-r from-transparent via-[var(--border)] to-transparent" />

      <TopMovers />

      <div className="h-px bg-gradient-to-r from-transparent via-[var(--border)] to-transparent" />

      <CompactNewsFeed />
    </div>
  );
}
