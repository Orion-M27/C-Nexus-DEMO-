"use client";

import { Activity, ArrowUpRight, Globe, Cpu, Search } from "lucide-react";
import Link from "next/link";
import { AssetGrid } from "@/components/asset-hub/AssetGrid";
import { SearchEngine } from "@/components/asset-hub/SearchEngine";
import { MarketDashboard } from "@/components/asset-hub/MarketDashboard";
import { useMarketData } from "@/hooks/useMarketData";
import { MACRO_DATA } from "@/lib/mock-data";
import { useState, useEffect } from "react";

// ─── Market countdown hook ──────────────────────────────────────────
function useMarketCountdown() {
  const [timeStr, setTimeStr] = useState("--:--");

  useEffect(() => {
    function update() {
      const now = new Date();
      const ny = new Date(now.toLocaleString("en-US", { timeZone: "America/New_York" }));
      const hours = ny.getHours();
      const minutes = ny.getMinutes();

      // NYSE: 9:30 AM - 4:00 PM ET
      const marketOpenMins = 9 * 60 + 30;
      const marketCloseMins = 16 * 60;
      const currentMins = hours * 60 + minutes;
      const day = ny.getDay();

      if (day === 0 || day === 6) {
        // Weekend — next Monday
        const daysUntilMonday = day === 0 ? 1 : 2;
        const minsUntil = daysUntilMonday * 24 * 60 + (marketOpenMins - currentMins);
        const h = Math.floor(minsUntil / 60);
        const m = minsUntil % 60;
        setTimeStr(`${h}h ${m}m`);
      } else if (currentMins < marketOpenMins) {
        const diff = marketOpenMins - currentMins;
        setTimeStr(`${Math.floor(diff / 60)}h ${diff % 60}m`);
      } else if (currentMins < marketCloseMins) {
        const diff = marketCloseMins - currentMins;
        setTimeStr(`${Math.floor(diff / 60)}h ${diff % 60}m`);
      } else {
        // After close, next day
        const diff = 24 * 60 - currentMins + marketOpenMins;
        setTimeStr(`${Math.floor(diff / 60)}h ${diff % 60}m`);
      }
    }

    update();
    const interval = setInterval(update, 60000);
    return () => clearInterval(interval);
  }, []);

  // Determine label
  const [label, setLabel] = useState("Markets open in");
  useEffect(() => {
    function updateLabel() {
      const now = new Date();
      const ny = new Date(now.toLocaleString("en-US", { timeZone: "America/New_York" }));
      const hours = ny.getHours();
      const minutes = ny.getMinutes();
      const currentMins = hours * 60 + minutes;
      const day = ny.getDay();
      const isWeekday = day > 0 && day < 6;
      const isOpen = isWeekday && currentMins >= 9 * 60 + 30 && currentMins < 16 * 60;
      setLabel(isOpen ? "Markets close in" : "Markets open in");
    }
    updateLabel();
    const interval = setInterval(updateLabel, 60000);
    return () => clearInterval(interval);
  }, []);

  return { timeStr, label };
}

const MARKET_STATS = [
  { label: "Global Mkt Cap", value: "$2.84T", change: "+1.2%", up: true },
  { label: "24h Volume", value: "$142B", change: "+8.4%", up: true },
  { label: "BTC Dominance", value: "52.4%", change: "-0.3%", up: false },
  { label: "Fear & Greed", value: "72", sublabel: "Greed", up: true },
  { label: "CPI", value: `${MACRO_DATA.cpi}%`, sublabel: "YoY", up: false },
  { label: "Fed Rate", value: `${MACRO_DATA.interestRate}%`, sublabel: "Target", up: false },
];

export default function AssetHubPage() {
  const { assets, isLoading } = useMarketData();
  const [typeFilter, setTypeFilter] = useState<string | null>(null);
  const { timeStr, label } = useMarketCountdown();

  const filteredAssets = typeFilter
    ? assets.filter((a) => a.type === typeFilter)
    : assets;

  return (
    <div className="p-4 sm:p-8 space-y-8 max-w-screen-2xl mx-auto">
      {/* Active Market Radar Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#d4af37]/10 border border-[#d4af37]/20">
              <div className="w-2 h-2 rounded-full bg-[#d4af37] animate-pulse-dot" />
              <span className="text-[11px] text-[#d4af37] font-semibold uppercase tracking-wider">
                Active Market Radar
              </span>
            </div>
          </div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] flex items-center gap-2">
            <Activity className="text-[#d4af37]" size={24} />
            Asset Hub
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Real-time market intelligence across stocks, crypto, forex & commodities
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px]">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border)]">
            <Globe size={12} className="text-[#d4af37]" />
            <span className="text-[var(--text-secondary)]">{label}</span>
            <span className="font-mono text-[#d4af37] font-semibold">{timeStr}</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border)]">
            <Cpu size={12} className="text-[#c9a84c]" />
            <span className="text-[var(--text-secondary)]">AI Engine</span>
            <span className="text-[#c9a84c] font-semibold">Active</span>
          </div>
        </div>
      </div>

      {/* Market Stats Bar */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
        {MARKET_STATS.map(({ label, value, change, sublabel, up }) => (
          <div
            key={label}
            className="card px-3 py-2.5"
          >
            <div className="text-[10px] text-[var(--text-muted)] mb-1">{label}</div>
            <div className="flex items-end gap-1.5">
              <span className="text-sm font-bold font-mono text-[var(--text-primary)]">
                {value}
              </span>
              {change && (
                <span
                  className={`text-[10px] font-medium ${up ? "text-[var(--accent-green)]" : "text-[var(--accent-red)]"}`}
                >
                  {change}
                </span>
              )}
              {sublabel && !change && (
                <span className="text-[10px] text-[var(--text-muted)]">{sublabel}</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Search Engine */}
      <div className="card p-4">
        <div className="flex items-center gap-2 mb-3">
          <Search size={14} className="text-[#d4af37]" />
          <span className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
            Asset Search
          </span>
        </div>
        <SearchEngine onTypeFilter={setTypeFilter} />
      </div>

      {/* Asset Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <Activity size={16} className="text-[#d4af37]" />
            Watchlist
            <span className="text-[11px] text-[var(--text-muted)] font-normal ml-1">
              {assets.length} assets · live
            </span>
          </h2>
          <Link
            href="/analytics"
            className="flex items-center gap-1.5 text-[11px] text-[#d4af37] hover:text-[#f5d76e] transition-colors"
          >
            View All
            <ArrowUpRight size={12} />
          </Link>
        </div>
        <AssetGrid assets={filteredAssets} isLoading={isLoading} />
      </div>

      {/* ─── Below-the-fold Dashboard ─── */}
      <MarketDashboard />
    </div>
  );
}
