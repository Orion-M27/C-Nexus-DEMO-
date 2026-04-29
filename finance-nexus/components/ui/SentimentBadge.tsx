"use client";

import { SentimentType } from "@/types";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface SentimentBadgeProps {
  sentiment: SentimentType;
  score: number;
  size?: "sm" | "md";
}

export function SentimentBadge({ sentiment, score, size = "sm" }: SentimentBadgeProps) {
  const config = {
    BULLISH: {
      label: "Bullish",
      icon: TrendingUp,
      class: "bg-[var(--accent-green)]/10 text-[var(--accent-green)] border-[var(--accent-green)]/20",
    },
    BEARISH: {
      label: "Bearish",
      icon: TrendingDown,
      class: "bg-[var(--accent-red)]/10 text-[var(--accent-red)] border-[var(--accent-red)]/20",
    },
    NEUTRAL: {
      label: "Neutral",
      icon: Minus,
      class: "bg-[#d4af37]/10 text-[#d4af37] border-[#d4af37]/20",
    },
  };

  const { label, icon: Icon, class: cls } = config[sentiment];

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-md border font-medium",
        cls,
        size === "sm" ? "text-[10px] px-1.5 py-0.5" : "text-xs px-2 py-1"
      )}
    >
      <Icon size={size === "sm" ? 9 : 11} />
      {label}
      <span className="opacity-60 font-mono">{score}%</span>
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="card p-4 space-y-3">
      <div className="flex justify-between items-start">
        <div className="space-y-1.5">
          <div className="w-16 h-4 rounded animate-shimmer" />
          <div className="w-24 h-3 rounded animate-shimmer" />
        </div>
        <div className="w-14 h-5 rounded animate-shimmer" />
      </div>
      <div className="w-28 h-7 rounded animate-shimmer" />
      <div className="w-full h-10 rounded animate-shimmer" />
      <div className="flex justify-between">
        <div className="w-16 h-3.5 rounded animate-shimmer" />
        <div className="w-12 h-3.5 rounded animate-shimmer" />
      </div>
    </div>
  );
}
