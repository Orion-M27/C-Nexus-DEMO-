"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { PORTFOLIO_POSITIONS } from "@/lib/mock-data";

const COLORS = ["#d4af37", "#c9a84c", "#b89e3a", "#f5d76e", "#a08520", "#8a7a50"];

const CustomTooltip = ({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { name: string; value: number }[];
}) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-strong px-3 py-2 rounded-lg text-sm shadow-xl">
        <p className="font-mono font-bold text-[var(--text-primary)]">
          {payload[0].name}
        </p>
        <p className="text-[var(--text-secondary)] font-mono">{payload[0].value}%</p>
      </div>
    );
  }
  return null;
};

export function AllocationChart() {
  return (
    <div className="flex flex-col gap-4">
      {/* Donut */}
      <div className="h-72 relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={PORTFOLIO_POSITIONS}
              cx="50%"
              cy="50%"
              innerRadius={78}
              outerRadius={112}
              dataKey="allocation"
              nameKey="symbol"
              paddingAngle={2}
              strokeWidth={0}
            >
              {PORTFOLIO_POSITIONS.map((_, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                  opacity={0.9}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        {/* Center label */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <div className="text-[10px] text-[var(--text-muted)] uppercase tracking-widest mb-1">
              Allocation
            </div>
            <div className="text-xl font-bold font-mono text-[var(--text-primary)]">100%</div>
          </div>
        </div>
      </div>

      {/* Custom legend */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-2 px-2">
        {PORTFOLIO_POSITIONS.map((pos, index) => (
          <div key={pos.symbol} className="flex items-center justify-between gap-2 group">
            <div className="flex items-center gap-2 min-w-0">
              <div
                className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
                style={{ backgroundColor: COLORS[index % COLORS.length] }}
              />
              <span className="text-[11px] font-mono text-[var(--text-secondary)] truncate group-hover:text-[var(--text-primary)] transition-colors">
                {pos.symbol}
              </span>
            </div>
            <span className="text-[11px] font-mono font-semibold text-[var(--text-primary)] flex-shrink-0">
              {pos.allocation}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
