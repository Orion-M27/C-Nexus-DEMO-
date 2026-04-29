"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface CircularProgressProps {
  value: number; // 0-100
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function CircularProgress({
  value,
  size = 140,
  strokeWidth = 10,
  className,
}: CircularProgressProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  // Color based on confidence
  const getColor = () => {
    if (value >= 75) return { stroke: "#4caf7d", glow: "rgba(76,175,125,0.3)" };
    if (value >= 55) return { stroke: "#d4af37", glow: "rgba(212,175,55,0.3)" };
    return { stroke: "#e05252", glow: "rgba(224,82,82,0.3)" };
  };

  const { stroke, glow } = getColor();
  const strokeDashoffset = circumference - (value / 100) * circumference;

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)}>
      <svg
        ref={svgRef}
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        style={{ filter: `drop-shadow(0 0 8px ${glow})` }}
      >
        {/* Track */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="rgba(212,175,55,0.08)"
          strokeWidth={strokeWidth}
        />
        {/* Progress arc */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{ transition: "stroke-dashoffset 1s ease, stroke 0.3s ease" }}
        />
      </svg>
      {/* Center Label */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="text-3xl font-bold font-mono tabular-nums"
          style={{ color: stroke }}
        >
          {value}%
        </span>
        <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-widest mt-0.5">
          Confidence
        </span>
      </div>
    </div>
  );
}
