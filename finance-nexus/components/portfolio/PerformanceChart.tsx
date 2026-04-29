"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { generatePerformanceData } from "@/lib/mock-data";
import { useMemo } from "react";

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { color: string; name: string; value: number }[];
  label?: string;
}) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-strong px-3.5 py-2.5 rounded-xl text-xs space-y-1.5 shadow-2xl">
        <p className="text-[var(--text-muted)] mb-2 font-mono text-[10px] uppercase tracking-wider">
          {label}
        </p>
        {payload.map((p) => (
          <div key={p.name} className="flex items-center gap-2.5">
            <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: p.color }} />
            <span className="text-[var(--text-secondary)]">{p.name}</span>
            <span
              className="font-mono font-semibold ml-auto"
              style={{ color: p.color }}
            >
              {p.value >= 0 ? "+" : ""}
              {p.value.toFixed(2)}%
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const CustomLegend = () => (
  <div className="flex items-center justify-center gap-6 mt-2 mb-1">
    {[
      { name: "AI Signals", color: "#d4af37", dashed: false },
      { name: "Portfolio", color: "#c9a84c", dashed: false },
      { name: "Benchmark", color: "#5a4e30", dashed: true },
    ].map(({ name, color, dashed }) => (
      <div key={name} className="flex items-center gap-1.5">
        <svg width="20" height="4" className="flex-shrink-0">
          <line
            x1="0" y1="2" x2="20" y2="2"
            stroke={color}
            strokeWidth="2"
            strokeDasharray={dashed ? "4 3" : undefined}
          />
        </svg>
        <span className="text-[10px] text-[var(--text-muted)]">{name}</span>
      </div>
    ))}
  </div>
);

export function PerformanceChart() {
  const data = useMemo(() => generatePerformanceData(), []);
  // Show every other data point for readability
  const filtered = data.filter((_, i) => i % 2 === 0);

  return (
    <div className="flex flex-col gap-1">
      <CustomLegend />
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={filtered} margin={{ top: 8, right: 16, left: -8, bottom: 8 }}>
            <CartesianGrid strokeDasharray="2 6" stroke="rgba(212,175,55,0.04)" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fill: "#5a4e30", fontSize: 10, fontFamily: "JetBrains Mono, monospace" }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => v.slice(5)}
            />
            <YAxis
              tick={{ fill: "#5a4e30", fontSize: 10, fontFamily: "JetBrains Mono, monospace" }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `${v > 0 ? "+" : ""}${v}%`}
              width={44}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine y={0} stroke="rgba(212,175,55,0.1)" strokeDasharray="4 4" />
            <Line
              type="monotone"
              dataKey="aiSignalReturn"
              name="AI Signals"
              stroke="#d4af37"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: "#d4af37", strokeWidth: 0 }}
            />
            <Line
              type="monotone"
              dataKey="portfolioReturn"
              name="Portfolio"
              stroke="#c9a84c"
              strokeWidth={1.5}
              dot={false}
              activeDot={{ r: 4, fill: "#c9a84c", strokeWidth: 0 }}
            />
            <Line
              type="monotone"
              dataKey="benchmarkReturn"
              name="Benchmark"
              stroke="#5a4e30"
              strokeWidth={1}
              strokeDasharray="4 4"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
