"use client";

import { AssetCard } from "@/components/asset-hub/AssetCard";
import { SkeletonCard } from "@/components/ui/SentimentBadge";
import { Asset } from "@/types";

interface AssetGridProps {
  assets: Asset[];
  isLoading: boolean;
}

export function AssetGrid({ assets, isLoading }: AssetGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {assets.map((asset, i) => (
        <AssetCard key={asset.symbol} asset={asset} index={i} />
      ))}
    </div>
  );
}
