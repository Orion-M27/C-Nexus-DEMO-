"use client";

import { useState, useEffect, Suspense, useMemo } from "react";
import { TradingChart } from "@/components/analytics/TradingChart";
import { SignalEngine } from "@/components/analytics/SignalEngine";
import { NewsFeed } from "@/components/analytics/NewsFeed";
import { SentimentGauge } from "@/components/analytics/SentimentGauge";
import { LineChart, Newspaper, Cpu, ChevronDown, PanelLeftClose, PanelRightClose } from "lucide-react";
import { ASSETS, generateOHLCV } from "@/lib/mock-data";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

const FEATURED_ASSETS = ASSETS.slice(0, 5);

function AnalyticsContent() {
  const searchParams = useSearchParams();
  const [selectedSymbol, setSelectedSymbol] = useState(FEATURED_ASSETS[0]);
  const [showAllAssets, setShowAllAssets] = useState(false);
  const [showLeftPanel, setShowLeftPanel] = useState(true);
  const [showRightPanel, setShowRightPanel] = useState(true);
  const [mobileTab, setMobileTab] = useState<"chart" | "signal" | "news">("chart");

  useEffect(() => {
    const symbolParam = searchParams.get("symbol");
    if (symbolParam) {
      const found = ASSETS.find(a => a.symbol === symbolParam);
      if (found) setSelectedSymbol(found);
    }
  }, [searchParams]);

  // Compute realistic OHLC from OHLCV data for the selected asset
  const dailyOHLC = useMemo(() => {
    const data = generateOHLCV(selectedSymbol.price, 1, 0.008);
    if (data.length === 0) {
      return {
        open: selectedSymbol.price * 0.998,
        high: selectedSymbol.price * 1.012,
        low: selectedSymbol.price * 0.988,
      };
    }
    const latestBar = data[data.length - 1];
    return {
      open: latestBar.open,
      high: Math.max(latestBar.high, selectedSymbol.price),
      low: Math.min(latestBar.low, selectedSymbol.price),
    };
  }, [selectedSymbol.symbol, selectedSymbol.price]);

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Asset Selector Row */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border)] bg-[var(--bg-secondary)] flex-shrink-0 overflow-x-auto">
        <div className="flex items-center gap-2 flex-shrink-0">
          <LineChart size={15} className="text-[#d4af37]" />
          <span className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider hidden sm:block">
            AI Analytics
          </span>
        </div>
        <div className="h-4 w-px bg-[var(--border)] flex-shrink-0" />
        <div className="flex items-center gap-1 flex-wrap">
          {(showAllAssets ? ASSETS : FEATURED_ASSETS).map((asset) => (
            <button
              key={asset.symbol}
              onClick={() => setSelectedSymbol(asset)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 flex-shrink-0 ${
                selectedSymbol.symbol === asset.symbol
                  ? "bg-[#d4af37]/15 text-[#d4af37] border border-[#d4af37]/25"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
              }`}
            >
              <span className="font-mono">{asset.symbol}</span>
              <span
                className={`text-[10px] ${
                  asset.changePercent24h >= 0 ? "text-[var(--accent-green)]" : "text-[var(--accent-red)]"
                }`}
              >
                {asset.changePercent24h >= 0 ? "+" : ""}
                {asset.changePercent24h.toFixed(2)}%
              </span>
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => setShowAllAssets((v) => !v)}
            className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors px-2 py-1 rounded-lg hover:bg-[var(--bg-card)]">
            {showAllAssets ? "Show Less" : "More Assets"}
            <ChevronDown size={12} className={`transition-transform ${showAllAssets ? "rotate-180" : ""}`} />
          </button>
          {/* Panel toggle buttons — desktop only */}
          <button
            onClick={() => setShowLeftPanel(!showLeftPanel)}
            className={cn(
              "hidden lg:flex items-center gap-1 px-2 py-1 rounded-lg text-xs transition-all",
              showLeftPanel ? "text-[#d4af37]" : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
            )}
            aria-label={showLeftPanel ? "Hide news panel" : "Show news panel"}
          >
            <PanelLeftClose size={14} />
          </button>
          <button
            onClick={() => setShowRightPanel(!showRightPanel)}
            className={cn(
              "hidden lg:flex items-center gap-1 px-2 py-1 rounded-lg text-xs transition-all",
              showRightPanel ? "text-[#d4af37]" : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
            )}
            aria-label={showRightPanel ? "Hide signal panel" : "Show signal panel"}
          >
            <PanelRightClose size={14} />
          </button>
        </div>
      </div>

      {/* Mobile Tab Navigation */}
      <div className="lg:hidden flex border-b border-[var(--border)] bg-[var(--bg-secondary)]">
        {([
          { key: "chart" as const, label: "Chart" },
          { key: "signal" as const, label: "AI Signal" },
          { key: "news" as const, label: "News" },
        ]).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setMobileTab(tab.key)}
            className={cn(
              "flex-1 py-2.5 text-xs font-semibold text-center border-b-2 transition-all",
              mobileTab === tab.key
                ? "border-[#d4af37] text-[#d4af37]"
                : "border-transparent text-[var(--text-muted)]"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Three-column layout — Desktop */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Left: News + Sentiment — Desktop or mobile tab */}
        {showLeftPanel && (
          <div className={cn(
            "w-72 flex-shrink-0 border-r border-[var(--border-strong)] overflow-y-auto flex flex-col bg-[var(--bg-secondary)]",
            "hidden lg:flex",
            mobileTab === "news" && "!flex lg:flex w-full lg:w-72"
          )}>
            {/* Sentiment Gauge */}
            <div className="p-4 border-b border-[var(--border)] flex-shrink-0">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-0.5 h-3.5 rounded-full bg-[#d4af37]" />
                <div className="w-1.5 h-1.5 rounded-full bg-[#d4af37] animate-pulse-dot" />
                <span className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-widest">
                  Sentiment Score
                </span>
              </div>
              <SentimentGauge
                score={selectedSymbol.sentimentScore}
                label="Social / News Sentiment"
              />
            </div>

            {/* News Feed */}
            <div className="flex-1 p-4">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-0.5 h-3.5 rounded-full bg-[#c9a84c]" />
                <Newspaper size={12} className="text-[#c9a84c]" />
                <span className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-widest">
                  Live News Feed
                </span>
              </div>
              <NewsFeed />
            </div>
          </div>
        )}

        {/* Center: Chart */}
        <div className={cn(
          "flex-1 flex flex-col min-w-0 bg-[var(--bg-primary)]",
          "hidden lg:flex",
          mobileTab === "chart" && "!flex lg:flex"
        )}>
          {/* Asset Price Header */}
          <div className="flex items-center gap-5 px-5 py-3 border-b border-[var(--border)] bg-[var(--bg-secondary)] flex-shrink-0 overflow-x-auto">
            <div className="flex-shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-lg font-black font-mono text-[var(--text-primary)] tracking-wide">
                  {selectedSymbol.symbol}
                </span>
                <span className="text-[10px] text-[var(--text-muted)] border border-[var(--border)] px-1.5 py-0.5 rounded-md font-mono uppercase">
                  {selectedSymbol.exchange}
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{selectedSymbol.name}</p>
            </div>
            <div className="h-8 w-px bg-[var(--border)] flex-shrink-0" />
            <div className="flex-shrink-0">
              <div className="text-xl font-bold font-mono text-[var(--text-primary)] tabular-nums">
                {selectedSymbol.type === "forex"
                  ? selectedSymbol.price.toFixed(4)
                  : selectedSymbol.price.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
              </div>
              <div
                className={`text-sm font-semibold font-mono ${
                  selectedSymbol.changePercent24h >= 0
                    ? "text-[var(--accent-green)]"
                    : "text-[var(--accent-red)]"
                }`}
              >
                {selectedSymbol.changePercent24h >= 0 ? "+" : ""}
                {selectedSymbol.changePercent24h.toFixed(2)}%
              </div>
            </div>
            <div className="h-8 w-px bg-[var(--border)] flex-shrink-0" />
            <div className="flex items-stretch gap-0 divide-x divide-[var(--border)]">
              {[
                { label: "Open", value: dailyOHLC.open.toFixed(2) },
                { label: "High", value: dailyOHLC.high.toFixed(2), color: "text-[var(--accent-green)]" },
                { label: "Low", value: dailyOHLC.low.toFixed(2), color: "text-[var(--accent-red)]" },
              ].map(({ label, value, color }) => (
                <div key={label} className="text-center px-4 flex-shrink-0">
                  <div className="text-[9px] text-[var(--text-muted)] uppercase tracking-widest mb-0.5">{label}</div>
                  <div className={`text-xs font-mono font-semibold ${color ?? "text-[var(--text-secondary)]"}`}>{value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Chart */}
          <div className="flex-1 min-h-[400px] lg:min-h-[500px] relative">
            <TradingChart
              symbol={selectedSymbol.symbol}
              basePrice={selectedSymbol.price}
            />
          </div>
        </div>

        {/* Right: Signal Engine — Desktop or mobile tab */}
        {showRightPanel && (
          <div className={cn(
            "w-72 flex-shrink-0 border-l border-[var(--border-strong)] overflow-y-auto bg-[var(--bg-secondary)]",
            "hidden lg:block",
            mobileTab === "signal" && "!block lg:block w-full lg:w-72"
          )}>
            <div className="px-4 py-3.5 border-b border-[var(--border)] flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-0.5 h-3.5 rounded-full bg-[#d4af37]" />
                <Cpu size={14} className="text-[#d4af37]" />
                <span className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-widest">
                  AI Signal Engine
                </span>
              </div>
            </div>
            <div className="p-4">
              <SignalEngine
                symbol={selectedSymbol.symbol}
                basePrice={selectedSymbol.price}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-[var(--text-muted)] animate-pulse">Loading analytics engine...</div>}>
      <AnalyticsContent />
    </Suspense>
  );
}
