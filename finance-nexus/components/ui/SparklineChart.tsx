"use client";

import { useEffect, useRef, memo } from "react";
import { SparklinePoint } from "@/types";

interface SparklineChartProps {
  data: SparklinePoint[];
  positive: boolean;
  height?: number;
  width?: number;
}

export const SparklineChart = memo(function SparklineChart({
  data,
  positive,
  height = 40,
  width = 100,
}: SparklineChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || data.length < 2) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const values = data.map((d) => d.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;

    const pad = 2;
    const drawWidth = width - pad * 2;
    const drawHeight = height - pad * 2;

    ctx.clearRect(0, 0, width, height);

    // Build path
    const points = values.map((v, i) => ({
      x: pad + (i / (values.length - 1)) * drawWidth,
      y: pad + drawHeight - ((v - min) / range) * drawHeight,
    }));

    // Fill gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    const color = positive ? "#4caf7d" : "#e05252";
    gradient.addColorStop(0, color + "40");
    gradient.addColorStop(1, color + "00");

    ctx.beginPath();
    ctx.moveTo(points[0].x, height);
    points.forEach((p) => ctx.lineTo(p.x, p.y));
    ctx.lineTo(points[points.length - 1].x, height);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    // Line
    ctx.beginPath();
    points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke();

    // Last dot
    const last = points[points.length - 1];
    ctx.beginPath();
    ctx.arc(last.x, last.y, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }, [data, positive, height, width]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width, height }}
      className="block"
    />
  );
});
