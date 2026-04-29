"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { generateOHLCV } from "@/lib/mock-data";

interface TradingChartProps {
  symbol: string;
  basePrice: number;
}

const TIMEFRAMES = [
  { label: "1D", days: 1, volatility: 0.008 },
  { label: "1W", days: 7, volatility: 0.012 },
  { label: "1M", days: 30, volatility: 0.018 },
  { label: "3M", days: 90, volatility: 0.025 },
  { label: "1Y", days: 365, volatility: 0.03 },
];

const INDICATOR_STYLES: Record<string, string> = {
  EMA20: "bg-[#d4af37]/15 text-[#d4af37] border-[#d4af37]/35",
  EMA50: "bg-[#c9a84c]/15 text-[#c9a84c] border-[#c9a84c]/35",
  RSI: "bg-[#b89e3a]/15 text-[#b89e3a] border-[#b89e3a]/35",
  MACD: "bg-[#a08520]/15 text-[#a08520] border-[#a08520]/35",
  Volume: "bg-[var(--accent-green)]/15 text-[var(--accent-green)] border-[var(--accent-green)]/35",
};

// ─── Technical Computations ───────────────────────────────────────────
function computeEMA(closes: number[], period: number): (number | null)[] {
  const k = 2 / (period + 1);
  const results: (number | null)[] = new Array(period - 1).fill(null);
  let ema = closes.slice(0, period).reduce((a, b) => a + b, 0) / period;
  results.push(ema);
  for (let i = period; i < closes.length; i++) {
    ema = closes[i] * k + ema * (1 - k);
    results.push(ema);
  }
  return results;
}

function computeRSI(closes: number[], period: number = 14): (number | null)[] {
  const results: (number | null)[] = new Array(period).fill(null);
  let gains = 0;
  let losses = 0;

  for (let i = 1; i <= period; i++) {
    const diff = closes[i] - closes[i - 1];
    if (diff > 0) gains += diff;
    else losses -= diff;
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;
  const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
  results.push(100 - 100 / (1 + rs));

  for (let i = period + 1; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? -diff : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
    const rsi = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
    results.push(rsi);
  }
  return results;
}

function computeMACD(
  closes: number[],
  fast: number = 12,
  slow: number = 26,
  signal: number = 9
): { macdLine: (number | null)[]; signalLine: (number | null)[]; histogram: (number | null)[] } {
  const emaFast = computeEMA(closes, fast);
  const emaSlow = computeEMA(closes, slow);

  const macdLine: (number | null)[] = emaFast.map((f, i) => {
    const s = emaSlow[i];
    if (f === null || s === null) return null;
    return f - s;
  });

  // Signal line is EMA of macd values
  const validMacd = macdLine.filter((v): v is number => v !== null);
  if (validMacd.length < signal) {
    return {
      macdLine,
      signalLine: macdLine.map(() => null),
      histogram: macdLine.map(() => null),
    };
  }

  const signalEMA = computeEMA(validMacd, signal);
  const signalLine: (number | null)[] = [];
  let signalIdx = 0;
  for (const v of macdLine) {
    if (v === null) {
      signalLine.push(null);
    } else {
      signalLine.push(signalEMA[signalIdx] ?? null);
      signalIdx++;
    }
  }

  const histogram = macdLine.map((m, i) => {
    const s = signalLine[i];
    if (m === null || s === null) return null;
    return m - s;
  });

  return { macdLine, signalLine, histogram };
}

export function TradingChart({ symbol, basePrice }: TradingChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chartRef = useRef<any>(null);
  const [activeIndicator, setActiveIndicator] = useState<string[]>(["EMA20", "EMA50"]);
  const [activeTimeframe, setActiveTimeframe] = useState("3M");

  const INDICATORS = ["EMA20", "EMA50", "RSI", "MACD", "Volume"];

  const initChart = useCallback(async () => {
    if (!chartContainerRef.current) return;

    const lc = await import("lightweight-charts");

    if (chartRef.current) {
      chartRef.current.remove();
      chartRef.current = null;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const chart: any = lc.createChart(chartContainerRef.current!, {
      width: chartContainerRef.current!.clientWidth,
      height: chartContainerRef.current!.clientHeight,
      layout: {
        background: { color: "transparent" },
        textColor: "#8a7a50",
        fontSize: 11,
        fontFamily: "JetBrains Mono, monospace",
      },
      grid: {
        vertLines: { color: "rgba(212,175,55,0.04)" },
        horzLines: { color: "rgba(212,175,55,0.04)" },
      },
      crosshair: {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        mode: (lc as any).CrosshairMode?.Normal ?? 0,
        vertLine: { color: "rgba(212,175,55,0.4)", width: 1, style: 3 },
        horzLine: { color: "rgba(212,175,55,0.4)", width: 1, style: 3 },
      },
      rightPriceScale: {
        borderColor: "rgba(212,175,55,0.08)",
      },
      timeScale: {
        borderColor: "rgba(212,175,55,0.08)",
        timeVisible: true,
        secondsVisible: false,
      },
    });

    chartRef.current = chart;

    const tf = TIMEFRAMES.find((t) => t.label === activeTimeframe) ?? TIMEFRAMES[2];
    const vol = basePrice > 1000 ? tf.volatility : tf.volatility * 0.7;
    const data = generateOHLCV(basePrice, tf.days, vol);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const CandlestickSeries = (lc as any).CandlestickSeries;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const LineSeries = (lc as any).LineSeries;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const HistogramSeries = (lc as any).HistogramSeries;

    // Candlestick Series
    let candleSeries;
    if (CandlestickSeries) {
      candleSeries = chart.addSeries(CandlestickSeries, {
        upColor: "#4caf7d",
        downColor: "#e05252",
        borderUpColor: "#4caf7d",
        borderDownColor: "#e05252",
        wickUpColor: "#6bc99a",
        wickDownColor: "#e87272",
      });
    } else {
      candleSeries = chart.addCandlestickSeries({
        upColor: "#4caf7d",
        downColor: "#e05252",
        borderUpColor: "#4caf7d",
        borderDownColor: "#e05252",
        wickUpColor: "#6bc99a",
        wickDownColor: "#e87272",
      });
    }

    const formattedData = data.map((d) => ({
      time: d.time as number,
      open: d.open,
      high: d.high,
      low: d.low,
      close: d.close,
    }));
    candleSeries.setData(formattedData);

    const closes = data.map((d) => d.close);

    const addLineSeries = (color: string, title: string, values: (number | null)[], priceScaleId?: string) => {
      const options: Record<string, unknown> = {
        color,
        lineWidth: 1.5,
        title,
        priceLineVisible: false,
        ...(priceScaleId ? { priceScaleId } : {}),
      };
      const series = LineSeries
        ? chart.addSeries(LineSeries, options)
        : chart.addLineSeries(options);
      series.setData(
        data
          .map((d, i) => (values[i] !== null ? { time: d.time as number, value: values[i]! } : null))
          .filter(Boolean)
      );
      return series;
    };

    // ── EMA Overlays ──
    if (activeIndicator.includes("EMA20") && closes.length >= 20) {
      addLineSeries("#d4af37", "EMA 20", computeEMA(closes, 20));
    }
    if (activeIndicator.includes("EMA50") && closes.length >= 50) {
      addLineSeries("#c9a84c", "EMA 50", computeEMA(closes, 50));
    }

    // ── Volume ──
    if (activeIndicator.includes("Volume")) {
      const volOptions = {
        priceFormat: { type: "volume" },
        priceScaleId: "vol",
      };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let volSeries: any;
      if (HistogramSeries) {
        volSeries = chart.addSeries(HistogramSeries, {
          ...volOptions,
          color: "rgba(212,175,55,0.3)",
        });
      } else if (chart.addHistogramSeries) {
        volSeries = chart.addHistogramSeries({
          ...volOptions,
          color: "rgba(212,175,55,0.3)",
        });
      }
      if (volSeries) {
        volSeries.priceScale().applyOptions({
          scaleMargins: { top: 0.85, bottom: 0 },
        });
        volSeries.setData(
          data.map((d) => ({
            time: d.time as number,
            value: d.volume,
            color: d.close >= d.open ? "rgba(76,175,125,0.35)" : "rgba(224,82,82,0.35)",
          }))
        );
      }
    }

    // ── RSI ──
    if (activeIndicator.includes("RSI") && closes.length >= 15) {
      const rsiValues = computeRSI(closes, 14);

      addLineSeries("#b89e3a", "RSI", rsiValues, "rsi");

      // Configure RSI scale
      chart.priceScale("rsi").applyOptions({
        scaleMargins: { top: 0.75, bottom: 0.02 },
        borderVisible: false,
      });

      // Add overbought/oversold reference lines
      const rsiOverbought = LineSeries
        ? chart.addSeries(LineSeries, { color: "rgba(224,82,82,0.3)", lineWidth: 1, lineStyle: 2, priceScaleId: "rsi", priceLineVisible: false, title: "" })
        : chart.addLineSeries({ color: "rgba(224,82,82,0.3)", lineWidth: 1, lineStyle: 2, priceScaleId: "rsi", priceLineVisible: false, title: "" });
      rsiOverbought.setData(
        data.map((d) => ({ time: d.time as number, value: 70 }))
      );

      const rsiOversold = LineSeries
        ? chart.addSeries(LineSeries, { color: "rgba(76,175,125,0.3)", lineWidth: 1, lineStyle: 2, priceScaleId: "rsi", priceLineVisible: false, title: "" })
        : chart.addLineSeries({ color: "rgba(76,175,125,0.3)", lineWidth: 1, lineStyle: 2, priceScaleId: "rsi", priceLineVisible: false, title: "" });
      rsiOversold.setData(
        data.map((d) => ({ time: d.time as number, value: 30 }))
      );
    }

    // ── MACD ──
    if (activeIndicator.includes("MACD") && closes.length >= 27) {
      const { macdLine, signalLine, histogram } = computeMACD(closes);

      // MACD line
      addLineSeries("#d4af37", "MACD", macdLine, "macd");

      // Signal line
      addLineSeries("#c9a84c", "Signal", signalLine, "macd");

      // Histogram
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let histSeries: any;
      if (HistogramSeries) {
        histSeries = chart.addSeries(HistogramSeries, {
          priceScaleId: "macd",
          priceLineVisible: false,
          title: "",
        });
      } else if (chart.addHistogramSeries) {
        histSeries = chart.addHistogramSeries({
          priceScaleId: "macd",
          priceLineVisible: false,
          title: "",
        });
      }
      if (histSeries) {
        histSeries.setData(
          data
            .map((d, i) => {
              const v = histogram[i];
              if (v === null) return null;
              return {
                time: d.time as number,
                value: v,
                color: v >= 0 ? "rgba(76,175,125,0.5)" : "rgba(224,82,82,0.5)",
              };
            })
            .filter(Boolean)
        );
      }

      chart.priceScale("macd").applyOptions({
        scaleMargins: { top: 0.78, bottom: 0.02 },
        borderVisible: false,
      });
    }

    chart.timeScale().fitContent();
  }, [symbol, basePrice, activeIndicator, activeTimeframe]);

  useEffect(() => {
    initChart();

    const ro = new ResizeObserver(() => {
      if (chartRef.current && chartContainerRef.current) {
        chartRef.current.resize(
          chartContainerRef.current.clientWidth,
          chartContainerRef.current.clientHeight
        );
      }
    });
    if (chartContainerRef.current) ro.observe(chartContainerRef.current);

    return () => {
      ro.disconnect();
      if (chartRef.current) {
        chartRef.current.remove();
        chartRef.current = null;
      }
    };
  }, [initChart]);

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border)] flex-shrink-0 bg-[var(--bg-secondary)] overflow-x-auto">
        {/* Timeframe selector */}
        <div className="flex items-center gap-0.5 p-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] flex-shrink-0">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf.label}
              onClick={() => setActiveTimeframe(tf.label)}
              className={`px-3 py-1.5 rounded-md text-[11px] font-semibold transition-all duration-150 ${
                activeTimeframe === tf.label
                  ? "bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/30 shadow-sm"
                  : "text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)]"
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>

        <div className="h-4 w-px bg-[var(--border)] flex-shrink-0" />

        {/* Indicator chips */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {INDICATORS.map((ind) => (
            <button
              key={ind}
              onClick={() =>
                setActiveIndicator((prev) =>
                  prev.includes(ind) ? prev.filter((i) => i !== ind) : [...prev, ind]
                )
              }
              className={`px-2.5 py-1 rounded-md text-[10px] font-semibold border transition-all duration-150 flex-shrink-0 ${
                activeIndicator.includes(ind)
                  ? INDICATOR_STYLES[ind] ?? "bg-[#d4af37]/15 text-[#d4af37] border-[#d4af37]/35"
                  : "bg-transparent text-[var(--text-muted)] border-[var(--border)] hover:border-[var(--border-strong)] hover:text-[var(--text-secondary)]"
              }`}
            >
              {ind}
            </button>
          ))}
        </div>

        {/* Legend */}
        <div className="ml-auto flex items-center gap-4 text-[11px] flex-shrink-0">
          {activeIndicator.includes("EMA20") && (
            <div className="flex items-center gap-1.5">
              <div className="w-4 h-0.5 rounded-full bg-[#d4af37]" />
              <span className="text-[var(--text-muted)] font-mono">EMA 20</span>
            </div>
          )}
          {activeIndicator.includes("EMA50") && (
            <div className="flex items-center gap-1.5">
              <div className="w-4 h-0.5 rounded-full bg-[#c9a84c]" />
              <span className="text-[var(--text-muted)] font-mono">EMA 50</span>
            </div>
          )}
          {activeIndicator.includes("RSI") && (
            <div className="flex items-center gap-1.5">
              <div className="w-4 h-0.5 rounded-full bg-[#b89e3a]" />
              <span className="text-[var(--text-muted)] font-mono">RSI 14</span>
            </div>
          )}
          {activeIndicator.includes("MACD") && (
            <div className="flex items-center gap-1.5">
              <div className="w-4 h-0.5 rounded-full bg-[#a08520]" />
              <span className="text-[var(--text-muted)] font-mono">MACD</span>
            </div>
          )}
        </div>
      </div>

      {/* Chart */}
      <div ref={chartContainerRef} className="flex-1 min-h-0" />
    </div>
  );
}
