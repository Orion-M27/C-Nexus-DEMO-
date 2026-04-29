"use client";

import { Asset } from "@/types";
import { SparklineChart } from "@/components/ui/SparklineChart";
import { SentimentBadge } from "@/components/ui/SentimentBadge";
import { formatPrice, formatPercent, formatLargeNumber, cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, ExternalLink } from "lucide-react";
import Link from "next/link";

const TYPE_COLORS: Record<string, string> = {
  stock: "bg-[#d4af37]/10 text-[#d4af37] border-[#d4af37]/20",
  crypto: "bg-[#c9a84c]/10 text-[#c9a84c] border-[#c9a84c]/20",
  forex: "bg-[#b89e3a]/10 text-[#b89e3a] border-[#b89e3a]/20",
  commodity: "bg-[#f5d76e]/10 text-[#f5d76e] border-[#f5d76e]/20",
  index: "bg-[#a08520]/10 text-[#a08520] border-[#a08520]/20",
};

const TYPE_AVATAR_COLORS: Record<string, string> = {
  stock: "from-[#d4af37]/20 to-[#d4af37]/5 border-[#d4af37]/20",
  crypto: "from-[#c9a84c]/20 to-[#c9a84c]/5 border-[#c9a84c]/20",
  forex: "from-[#b89e3a]/20 to-[#b89e3a]/5 border-[#b89e3a]/20",
  commodity: "from-[#f5d76e]/20 to-[#f5d76e]/5 border-[#f5d76e]/20",
  index: "from-[#a08520]/20 to-[#a08520]/5 border-[#a08520]/20",
};

interface AssetCardProps {
  asset: Asset;
  index: number;
}

export function AssetCard({ asset, index }: AssetCardProps) {
  const positive = asset.changePercent24h >= 0;

  const formatAssetPrice = (asset: Asset) => {
    if (asset.type === "forex") return asset.price.toFixed(4);
    if (asset.type === "index" || asset.price < 10) return asset.price.toFixed(2);
    return formatPrice(asset.price, asset.price > 1000 ? 2 : 2);
  };

  const avatarGrad = TYPE_AVATAR_COLORS[asset.type] ?? "from-[var(--bg-card-hover)] to-[var(--bg-secondary)] border-[var(--border)]";
  const typeBadge = TYPE_COLORS[asset.type] ?? "bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--border)]";

  return (
    <Link
      href={`/analytics?symbol=${asset.symbol}`}
      className={cn(
        "card p-5 flex flex-col gap-0 cursor-pointer animate-fade-in-up block",
        "border-l-2 transition-all duration-200",
        positive
          ? "border-l-[var(--accent-green)]/0 hover:border-l-[var(--accent-green)]/60"
          : "border-l-[var(--accent-red)]/0 hover:border-l-[var(--accent-red)]/60",
        "hover:shadow-[0_4px_24px_rgba(0,0,0,0.4)]"
      )}
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center border text-sm font-bold text-[var(--text-primary)] flex-shrink-0",
              avatarGrad
            )}
          >
            {asset.symbol.slice(0, 2)}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold text-[var(--text-primary)] tracking-wide">
                {asset.symbol}
              </span>
              <ExternalLink size={10} className="text-[var(--text-muted)] opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <p className="text-[11px] text-[var(--text-muted)] truncate max-w-[130px] mt-0.5">
              {asset.name}
            </p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <span
            className={cn(
              "text-[9px] px-1.5 py-0.5 rounded-md border font-mono uppercase tracking-wider",
              typeBadge
            )}
          >
            {asset.type}
          </span>
          <span className="text-[9px] px-1.5 py-0.5 rounded border border-[var(--border)] text-[var(--text-muted)] font-mono uppercase truncate max-w-[56px]">
            {asset.exchange}
          </span>
        </div>
      </div>

      {/* Price + Sparkline */}
      <div className="flex justify-between items-center mt-4 relative">
        <div className="z-10">
          <div className="text-2xl font-bold font-mono text-[var(--text-primary)] tabular-nums leading-tight">
            {formatAssetPrice(asset)}
          </div>
          <div
            className={cn(
              "flex items-center gap-1 text-sm font-semibold mt-1",
              positive ? "text-[var(--accent-green)]" : "text-[var(--accent-red)]"
            )}
          >
            {positive ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
            <span className="font-mono">{formatPercent(asset.changePercent24h)}</span>
          </div>
        </div>

        {/* Sparkline */}
        <div className="absolute right-0 top-1/2 -translate-y-1/2 opacity-75">
          <SparklineChart
            data={asset.sparkline}
            positive={positive}
            width={130}
            height={52}
          />
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 mt-3 border-t border-[var(--border)]">
        <div className="text-[10px] text-[var(--text-muted)]">
          Vol{" "}
          <span className="text-[var(--text-secondary)] font-mono font-medium">
            {formatLargeNumber(asset.volume24h)}
          </span>
        </div>
        <SentimentBadge sentiment={asset.sentiment} score={asset.sentimentScore} />
      </div>
    </Link>
  );
}
