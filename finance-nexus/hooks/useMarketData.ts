"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Asset } from "@/types";
import { ASSETS } from "@/lib/mock-data";

export function useMarketData() {
  // Store initial prices to prevent drift
  const initialPricesRef = useRef<Map<string, number>>(new Map());

  const [assets, setAssets] = useState<Asset[]>(() => {
    // Capture initial prices on first render
    const map = new Map<string, number>();
    ASSETS.forEach((a) => map.set(a.symbol, a.price));
    initialPricesRef.current = map;
    return ASSETS;
  });
  const [isLoading, setIsLoading] = useState(true);

  const simulateTick = useCallback(() => {
    setAssets((prev) =>
      prev.map((asset) => {
        const volatility = asset.type === "crypto" ? 0.003 : 0.0015;
        const tick = (Math.random() - 0.49) * volatility;
        const newPrice = Math.max(asset.price * (1 + tick), 0.01);

        // Calculate change from INITIAL price to prevent drift
        const initialPrice = initialPricesRef.current.get(asset.symbol) ?? asset.price;
        const newChange = newPrice - initialPrice;
        const newChangePercent = initialPrice !== 0 ? (newChange / initialPrice) * 100 : 0;

        const newSparkline = [
          ...asset.sparkline.slice(1),
          { time: Date.now(), value: newPrice },
        ];

        return {
          ...asset,
          price: newPrice,
          change24h: newChange,
          changePercent24h: isFinite(newChangePercent) ? newChangePercent : 0,
          sparkline: newSparkline,
        };
      })
    );
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const interval = setInterval(simulateTick, 3000);
    return () => clearInterval(interval);
  }, [simulateTick]);

  return { assets, isLoading };
}
