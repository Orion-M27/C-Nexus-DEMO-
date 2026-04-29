"use client";

import { useState, useEffect, useCallback } from "react";
import { SignalResult } from "@/types";
import { computeSignal, generateTechnicalSignals } from "@/lib/signal-calculator";
import { NEWS_FEED, MACRO_DATA } from "@/lib/mock-data";

export function useSignal(symbol: string, basePrice: number) {
  const [signal, setSignal] = useState<SignalResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const compute = useCallback(() => {
    const technicals = generateTechnicalSignals(basePrice);
    const result = computeSignal(technicals, NEWS_FEED, MACRO_DATA);
    setSignal(result);
    setIsLoading(false);
  }, [basePrice]);

  // Initial compute on symbol change
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(compute, 1200);
    return () => clearTimeout(timer);
  }, [symbol, compute]);

  // Refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setIsLoading(true);
      setTimeout(compute, 800);
    }, 30000);
    return () => clearInterval(interval);
  }, [compute]);

  return { signal, isLoading };
}
