"use client";

import { useState, useRef, useEffect } from "react";
import { Search, X, TrendingUp, Bitcoin, DollarSign, BarChart2 } from "lucide-react";
import { ASSETS } from "@/lib/mock-data";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

const QUICK_TAGS = [
  { label: "Stocks", key: "stock", icon: TrendingUp, color: "text-[#d4af37] bg-[#d4af37]/10 border-[#d4af37]/20" },
  { label: "Crypto", key: "crypto", icon: Bitcoin, color: "text-[#c9a84c] bg-[#c9a84c]/10 border-[#c9a84c]/20" },
  { label: "Forex", key: "forex", icon: DollarSign, color: "text-[#b89e3a] bg-[#b89e3a]/10 border-[#b89e3a]/20" },
  { label: "Gold", key: "commodity", icon: BarChart2, color: "text-[#f5d76e] bg-[#f5d76e]/10 border-[#f5d76e]/20" },
];

const TRENDING = ["TSLA", "BTC", "ETH", "XAU/USD", "NVDA", "SPX", "EUR/USD"];

interface SearchEngineProps {
  onTypeFilter?: (type: string | null) => void;
}

export function SearchEngine({ onTypeFilter }: SearchEngineProps) {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [activeType, setActiveType] = useState<string | null>(null);
  const router = useRouter();
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const results = query.trim().length > 0
    ? ASSETS.filter(
        (a) =>
          a.symbol.toLowerCase().includes(query.toLowerCase()) ||
          a.name.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 6)
    : [];

  const handleSelect = (symbol: string) => {
    setQuery("");
    setFocused(false);
    router.push(`/analytics?symbol=${symbol}`);
  };

  const handleTypeFilter = (key: string) => {
    const next = activeType === key ? null : key;
    setActiveType(next);
    onTypeFilter?.(next);
  };

  const handleTrending = (tag: string) => {
    setQuery(tag);
    setFocused(true);
  };

  return (
    <div className="relative" ref={wrapperRef}>
      {/* Search Bar */}
      <div
        className={`relative flex items-center rounded-xl border transition-all duration-300 ${
          focused
            ? "border-[#d4af37]/50 bg-[var(--bg-card)] shadow-lg shadow-[#d4af37]/5"
            : "border-[var(--border)] bg-[var(--bg-card)]"
        }`}
      >
        <Search
          size={18}
          className={`ml-4 flex-shrink-0 transition-colors duration-200 ${
            focused ? "text-[#d4af37]" : "text-[var(--text-muted)]"
          }`}
        />
        <input
          type="text"
          placeholder="Search stocks, crypto, forex, commodities, indices..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          className="flex-1 h-12 px-3 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="mr-2 w-6 h-6 flex items-center justify-center rounded-md hover:bg-[var(--bg-card-hover)] text-[var(--text-muted)] transition-all"
          >
            <X size={14} />
          </button>
        )}
        <div className="h-6 border-l border-[var(--border)] mx-2" />
        <div className="flex items-center gap-2 pr-4">
          {QUICK_TAGS.map(({ label, key, icon: Icon, color }) => (
            <button
              key={key}
              onClick={() => handleTypeFilter(key)}
              className={cn(
                "flex items-center gap-1 text-[11px] px-2 py-0.5 rounded border font-medium transition-all",
                color,
                activeType === key ? "ring-1 ring-current ring-offset-1 ring-offset-transparent" : "opacity-70 hover:opacity-100"
              )}
            >
              <Icon size={9} />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Search Results Dropdown */}
      {focused && query.trim().length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl shadow-2xl overflow-hidden z-50 animate-fade-in-up">
          {results.length > 0 ? (
            <div className="py-2">
              <div className="px-4 py-2 text-[10px] text-[var(--text-muted)] uppercase tracking-widest font-semibold border-b border-[var(--border)]">
                Results — {results.length} found
              </div>
              {results.map((asset) => (
                <button
                  key={asset.symbol}
                  onClick={() => handleSelect(asset.symbol)}
                  className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-[var(--bg-card-hover)] transition-colors text-left gap-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--bg-card-hover)] to-[var(--bg-secondary)] flex items-center justify-center border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] flex-shrink-0">
                      {asset.symbol.slice(0, 2)}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[var(--text-primary)]">{asset.symbol}</div>
                      <div className="text-[10px] text-[var(--text-muted)] truncate max-w-[200px]">{asset.name}</div>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-sm font-mono text-[var(--text-primary)]">
                      ${asset.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                    <div
                      className={cn(
                        "text-[10px] font-medium font-mono",
                        asset.changePercent24h >= 0 ? "text-[var(--accent-green)]" : "text-[var(--accent-red)]"
                      )}
                    >
                      {asset.changePercent24h >= 0 ? "+" : ""}{asset.changePercent24h.toFixed(2)}%
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="p-6 text-center">
              <Search size={24} className="mx-auto mb-2 text-[var(--text-muted)]" />
              <p className="text-sm text-[var(--text-muted)]">No assets found for &quot;{query}&quot;</p>
            </div>
          )}
        </div>
      )}

      {/* Trending Tags */}
      <div className="flex items-center gap-2 mt-3 flex-wrap">
        <span className="text-[11px] text-[var(--text-muted)]">Trending:</span>
        {TRENDING.map((tag) => (
          <button
            key={tag}
            onClick={() => handleTrending(tag)}
            className="text-[11px] px-2.5 py-1 rounded-md bg-[var(--bg-card)] border border-[var(--border)] text-[var(--text-secondary)] hover:border-[#d4af37]/40 hover:text-[#d4af37] transition-all duration-200 font-mono"
          >
            {tag}
          </button>
        ))}
      </div>
    </div>
  );
}
