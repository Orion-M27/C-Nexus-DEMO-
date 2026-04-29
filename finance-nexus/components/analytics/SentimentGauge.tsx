"use client";


interface SentimentGaugeProps {
  score: number; // 0-100
  label?: string;
}

export function SentimentGauge({ score, label = "Market Sentiment" }: SentimentGaugeProps) {
  const width = 240;
  const height = 130;
  const cx = width / 2;
  const cy = 118;
  const r = 88;

  const startAngle = -Math.PI;
  const endAngle = 0;
  const totalAngle = endAngle - startAngle;

  const describeArc = (startA: number, endA: number) => {
    const x1 = cx + r * Math.cos(startA);
    const y1 = cy + r * Math.sin(startA);
    const x2 = cx + r * Math.cos(endA);
    const y2 = cy + r * Math.sin(endA);
    return `M ${x1} ${y1} A ${r} ${r} 0 ${endA - startA > Math.PI ? 1 : 0} 1 ${x2} ${y2}`;
  };

  const angle = startAngle + (score / 100) * totalAngle;
  const needleX = cx + (r - 14) * Math.cos(angle);
  const needleY = cy + (r - 14) * Math.sin(angle);

  const getLabel = () => {
    if (score >= 80) return { text: "Extreme Greed", color: "#4caf7d" };
    if (score >= 60) return { text: "Greed", color: "#6bc99a" };
    if (score >= 45) return { text: "Neutral", color: "#d4af37" };
    if (score >= 25) return { text: "Fear", color: "#e87272" };
    return { text: "Extreme Fear", color: "#e05252" };
  };

  const { text, color } = getLabel();

  return (
    <div className="flex flex-col items-center gap-3">
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#e05252" />
            <stop offset="25%" stopColor="#e87272" />
            <stop offset="50%" stopColor="#d4af37" />
            <stop offset="75%" stopColor="#6bc99a" />
            <stop offset="100%" stopColor="#4caf7d" />
          </linearGradient>
          <filter id="needleGlow">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Track */}
        <path
          d={describeArc(startAngle, endAngle)}
          fill="none"
          stroke="rgba(212,175,55,0.08)"
          strokeWidth={16}
          strokeLinecap="round"
        />
        {/* Colored arc */}
        <path
          d={describeArc(startAngle, angle)}
          fill="none"
          stroke="url(#gaugeGrad)"
          strokeWidth={16}
          strokeLinecap="round"
        />

        {/* Tick marks */}
        {[0, 25, 50, 75, 100].map((pct) => {
          const a = startAngle + (pct / 100) * totalAngle;
          const x1 = cx + (r - 23) * Math.cos(a);
          const y1 = cy + (r - 23) * Math.sin(a);
          const x2 = cx + (r - 10) * Math.cos(a);
          const y2 = cy + (r - 10) * Math.sin(a);
          return (
            <line
              key={pct}
              x1={x1} y1={y1} x2={x2} y2={y2}
              stroke="rgba(212,175,55,0.15)"
              strokeWidth={1.5}
            />
          );
        })}

        {/* Needle */}
        <line
          x1={cx} y1={cy}
          x2={needleX} y2={needleY}
          stroke={color}
          strokeWidth={2.5}
          strokeLinecap="round"
          filter="url(#needleGlow)"
        />
        {/* Needle hub */}
        <circle cx={cx} cy={cy} r={5} fill={color} opacity={0.9} />
        <circle cx={cx} cy={cy} r={3} fill="var(--bg-secondary)" />

        {/* Score text */}
        <text
          x={cx} y={cy - 26}
          textAnchor="middle"
          fill={color}
          fontSize="24"
          fontWeight="800"
          fontFamily="JetBrains Mono, monospace"
        >
          {score}
        </text>

        {/* Corner labels */}
        <text x={18} y={cy + 20} fill="rgba(212,175,55,0.25)" fontSize="9" fontFamily="Inter, sans-serif">Fear</text>
        <text x={width - 30} y={cy + 20} fill="rgba(212,175,55,0.25)" fontSize="9" fontFamily="Inter, sans-serif">Greed</text>
      </svg>

      {/* Status badge */}
      <div
        className="px-3 py-1 rounded-full border text-xs font-semibold"
        style={{ color, borderColor: `${color}30`, backgroundColor: `${color}10` }}
      >
        {text}
      </div>
      <div className="text-[10px] text-[var(--text-muted)] -mt-1">{label}</div>
    </div>
  );
}
