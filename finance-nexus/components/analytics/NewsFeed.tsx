"use client";

import { NewsItem } from "@/types";
import { NEWS_FEED } from "@/lib/mock-data";
import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

const IMPACT_CONFIG = {
  HIGH: { label: "HIGH", cls: "bg-[var(--accent-red)]/10 text-[var(--accent-red)] border-[var(--accent-red)]/25" },
  MEDIUM: { label: "MED", cls: "bg-[#d4af37]/10 text-[#d4af37] border-[#d4af37]/25" },
  LOW: { label: "LOW", cls: "bg-[var(--accent-green)]/10 text-[var(--accent-green)] border-[var(--accent-green)]/25" },
};

interface NewsFeedProps {
  headlines?: NewsItem[];
}

export function NewsFeed({ headlines = NEWS_FEED }: NewsFeedProps) {
  return (
    <div className="space-y-1.5">
      {headlines.map((item) => {
        const impact = IMPACT_CONFIG[item.impact];
        return (
          <div
            key={item.id}
            className="p-3.5 rounded-xl hover:bg-[var(--bg-card-hover)] transition-all duration-200 cursor-pointer group border border-transparent hover:border-[var(--border)] hover:shadow-[0_2px_12px_rgba(0,0,0,0.2)]"
          >
            <div className="flex items-start gap-2.5">
              <span
                className={cn(
                  "text-[9px] px-1.5 py-0.5 rounded-md border font-bold flex-shrink-0 mt-0.5 tracking-wider uppercase",
                  impact.cls
                )}
              >
                {impact.label}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-[12px] text-[var(--text-primary)] leading-relaxed group-hover:text-[var(--text-primary)] transition-colors line-clamp-2">
                  {item.headline}
                </p>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <span className="text-[10px] text-[#d4af37] font-semibold">{item.source}</span>
                  <span className="text-[var(--text-muted)] text-[10px]">·</span>
                  <span className="text-[10px] text-[var(--text-muted)]">{item.time}</span>
                  {item.asset && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-[var(--bg-card)] text-[var(--text-muted)] border border-[var(--border)] font-mono">
                      {item.asset}
                    </span>
                  )}
                </div>
              </div>
              <ExternalLink
                size={11}
                className="text-[var(--text-muted)] group-hover:text-[#d4af37] flex-shrink-0 opacity-0 group-hover:opacity-100 transition-all mt-0.5"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
