"use client";

import { useState } from "react";
import { TrendingDown, TrendingUp } from "lucide-react";

type DateRange = "7d" | "30d" | "90d";

const DAILY_CALLS_7D = [
  { day: "Mon", calls: 1240 },
  { day: "Tue", calls: 1890 },
  { day: "Wed", calls: 1450 },
  { day: "Thu", calls: 2100 },
  { day: "Fri", calls: 1670 },
  { day: "Sat", calls: 940 },
  { day: "Sun", calls: 820 },
];

const DAILY_CALLS_30D = Array.from({ length: 30 }, (_, i) => ({
  day: `D${i + 1}`,
  calls: Math.floor(800 + Math.random() * 1500),
}));

const DAILY_CALLS_90D = Array.from({ length: 90 }, (_, i) => ({
  day: `W${Math.floor(i / 7) + 1}`,
  calls: Math.floor(600 + Math.random() * 2000),
}));

const LATENCY_DATA = [
  { slug: "welcome-email", latency: 312 },
  { slug: "summarize-article", latency: 891 },
  { slug: "support-reply", latency: 423 },
  { slug: "onboarding-tip", latency: 267 },
  { slug: "changelog-summary", latency: 654 },
];

const COST_DATA_7D = [120, 145, 132, 178, 165, 89, 76];
const COST_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const TOP_PROMPTS = [
  { slug: "welcome-email", calls: 4230, avgLatency: 312, errorRate: 0.8 },
  { slug: "summarize-article", calls: 3110, avgLatency: 891, errorRate: 2.1 },
  { slug: "support-reply", calls: 1870, avgLatency: 423, errorRate: 1.4 },
  { slug: "onboarding-tip", calls: 940, avgLatency: 267, errorRate: 0.3 },
  { slug: "changelog-summary", calls: 430, avgLatency: 654, errorRate: 3.8 },
];

function BarChart({ data }: { data: { day: string; calls: number }[] }) {
  const displayData = data.slice(0, 14); // show max 14 bars for readability
  const maxCalls = Math.max(...displayData.map((d) => d.calls));
  return (
    <div className="flex items-end gap-1 h-40 mt-4">
      {displayData.map((d, i) => (
        <div key={i} className="flex flex-col items-center flex-1 min-w-0 gap-1">
          <div
            className="w-full rounded-t-sm transition-all hover:opacity-80"
            style={{
              height: `${(d.calls / maxCalls) * 100}%`,
              backgroundColor: "#6366f1",
              minHeight: "4px",
            }}
          />
          <span
            className="text-xs truncate w-full text-center"
            style={{ color: "#64748b", fontSize: "10px" }}
          >
            {d.day}
          </span>
        </div>
      ))}
    </div>
  );
}

function HorizBar({ items }: { items: { slug: string; latency: number }[] }) {
  const maxLatency = Math.max(...items.map((i) => i.latency));
  return (
    <div className="space-y-3 mt-4">
      {items.map((item) => (
        <div key={item.slug}>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-mono" style={{ color: "#a5b4fc" }}>
              {item.slug}
            </span>
            <span style={{ color: "#64748b" }}>{item.latency}ms</span>
          </div>
          <div
            className="h-2 rounded-full overflow-hidden"
            style={{ backgroundColor: "#2d2d4e" }}
          >
            <div
              className="h-full rounded-full"
              style={{
                width: `${(item.latency / maxLatency) * 100}%`,
                backgroundColor: item.latency > 700 ? "#ef4444" : item.latency > 400 ? "#eab308" : "#22c55e",
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function LineChart({ data, labels }: { data: number[]; labels: string[] }) {
  const maxVal = Math.max(...data);
  const minVal = Math.min(...data);
  const range = maxVal - minVal || 1;
  const w = 560;
  const h = 140;
  const pad = 10;
  const stepX = (w - pad * 2) / (data.length - 1);

  const points = data.map((v, i) => ({
    x: pad + i * stepX,
    y: h - pad - ((v - minVal) / range) * (h - pad * 2),
  }));

  const polyline = points.map((p) => `${p.x},${p.y}`).join(" ");

  // Fill path
  const fillPath = `M ${points[0].x},${h - pad} L ${points.map((p) => `${p.x},${p.y}`).join(" L ")} L ${points[points.length - 1].x},${h - pad} Z`;

  return (
    <div className="mt-4 overflow-x-auto">
      <svg viewBox={`0 0 ${w + pad} ${h}`} className="w-full" style={{ height: "140px" }}>
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={fillPath} fill="url(#lineGrad)" />
        <polyline
          points={polyline}
          fill="none"
          stroke="#6366f1"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="3" fill="#6366f1" />
        ))}
        {/* X-axis labels */}
        {labels.map((label, i) => (
          <text
            key={i}
            x={pad + i * stepX}
            y={h}
            textAnchor="middle"
            style={{ fill: "#64748b", fontSize: "9px" }}
          >
            {label}
          </text>
        ))}
      </svg>
    </div>
  );
}

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState<DateRange>("7d");

  const callsData =
    dateRange === "7d"
      ? DAILY_CALLS_7D
      : dateRange === "30d"
      ? DAILY_CALLS_30D.slice(0, 30)
      : DAILY_CALLS_90D.slice(0, 14); // show weekly aggregates

  const errorRate = 2.3;
  const prevErrorRate = 2.8;
  const errorImproving = errorRate < prevErrorRate;

  return (
    <div className="max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "#f1f5f9" }}>Analytics</h1>
          <p className="text-sm mt-1" style={{ color: "#64748b" }}>
            Performance metrics for your prompts
          </p>
        </div>
        {/* Date range tabs */}
        <div
          className="flex rounded-xl p-1"
          style={{ backgroundColor: "#1a1a2e", border: "1px solid #2d2d4e" }}
        >
          {(["7d", "30d", "90d"] as DateRange[]).map((r) => (
            <button
              key={r}
              onClick={() => setDateRange(r)}
              className="px-4 py-1.5 rounded-lg text-sm font-medium transition-all"
              style={{
                backgroundColor: dateRange === r ? "#6366f1" : "transparent",
                color: dateRange === r ? "white" : "#64748b",
              }}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Charts grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* API calls per day */}
        <div
          className="p-5 rounded-xl"
          style={{ backgroundColor: "#1a1a2e", border: "1px solid #2d2d4e" }}
        >
          <h3 className="font-semibold text-sm" style={{ color: "#f1f5f9" }}>
            API Calls Per Day
          </h3>
          <p className="text-xs mt-0.5" style={{ color: "#64748b" }}>
            Total calls over the last {dateRange}
          </p>
          <BarChart data={callsData} />
        </div>

        {/* Avg latency per prompt */}
        <div
          className="p-5 rounded-xl"
          style={{ backgroundColor: "#1a1a2e", border: "1px solid #2d2d4e" }}
        >
          <h3 className="font-semibold text-sm" style={{ color: "#f1f5f9" }}>
            Avg Latency Per Prompt
          </h3>
          <p className="text-xs mt-0.5" style={{ color: "#64748b" }}>
            Average response time in milliseconds
          </p>
          <HorizBar items={LATENCY_DATA} />
        </div>

        {/* Token cost over time */}
        <div
          className="p-5 rounded-xl"
          style={{ backgroundColor: "#1a1a2e", border: "1px solid #2d2d4e" }}
        >
          <h3 className="font-semibold text-sm" style={{ color: "#f1f5f9" }}>
            Token Cost Over Time
          </h3>
          <p className="text-xs mt-0.5" style={{ color: "#64748b" }}>
            Estimated cost in USD cents per day
          </p>
          <LineChart data={COST_DATA_7D} labels={COST_LABELS} />
        </div>

        {/* Error rate card */}
        <div
          className="p-5 rounded-xl flex flex-col justify-between"
          style={{ backgroundColor: "#1a1a2e", border: "1px solid #2d2d4e" }}
        >
          <div>
            <h3 className="font-semibold text-sm" style={{ color: "#f1f5f9" }}>
              Error Rate
            </h3>
            <p className="text-xs mt-0.5" style={{ color: "#64748b" }}>
              Percentage of failed API calls
            </p>
          </div>
          <div className="flex items-end gap-4 mt-6">
            <span className="text-7xl font-bold" style={{ color: "#f1f5f9" }}>
              {errorRate}%
            </span>
            <div className="mb-2 flex items-center gap-1.5">
              {errorImproving ? (
                <>
                  <TrendingDown size={20} className="text-green-400" />
                  <span className="text-sm font-medium text-green-400">
                    -{(prevErrorRate - errorRate).toFixed(1)}% vs last period
                  </span>
                </>
              ) : (
                <>
                  <TrendingUp size={20} className="text-red-400" />
                  <span className="text-sm font-medium text-red-400">
                    +{(errorRate - prevErrorRate).toFixed(1)}% vs last period
                  </span>
                </>
              )}
            </div>
          </div>
          {/* Sparkline */}
          <div className="flex items-end gap-1 h-8 mt-4">
            {[1.2, 1.8, 2.0, 1.5, 2.8, 2.3, 2.3].map((v, i) => (
              <div
                key={i}
                className="flex-1 rounded-t"
                style={{
                  height: `${(v / 3) * 100}%`,
                  backgroundColor: v > 2.5 ? "#ef4444" : "#6366f1",
                  opacity: 0.7,
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Top prompts table */}
      <div
        className="rounded-xl overflow-hidden"
        style={{ backgroundColor: "#1a1a2e", border: "1px solid #2d2d4e" }}
      >
        <div
          className="px-6 py-4 border-b"
          style={{ borderColor: "#2d2d4e" }}
        >
          <h2 className="font-semibold" style={{ color: "#f1f5f9" }}>
            Top Prompts
          </h2>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderBottom: "1px solid #2d2d4e" }}>
              {["Slug", "Calls", "Avg Latency", "Error Rate"].map((h) => (
                <th
                  key={h}
                  className="text-left px-6 py-3.5 text-xs font-medium uppercase tracking-wider"
                  style={{ color: "#64748b" }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y" style={{ borderColor: "#2d2d4e" }}>
            {TOP_PROMPTS.map((p, i) => (
              <tr key={p.slug} className="hover:bg-white/[0.02]">
                <td className="px-6 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-600 w-4">{i + 1}</span>
                    <span
                      className="font-mono text-xs px-2 py-1 rounded"
                      style={{ backgroundColor: "#0f0f1a", color: "#a5b4fc" }}
                    >
                      {p.slug}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-3.5 font-medium" style={{ color: "#f1f5f9" }}>
                  {p.calls.toLocaleString()}
                </td>
                <td className="px-6 py-3.5" style={{ color: "#94a3b8" }}>
                  {p.avgLatency}ms
                </td>
                <td className="px-6 py-3.5">
                  <span
                    className="text-xs font-medium"
                    style={{
                      color:
                        p.errorRate > 3
                          ? "#ef4444"
                          : p.errorRate > 1.5
                          ? "#eab308"
                          : "#22c55e",
                    }}
                  >
                    {p.errorRate.toFixed(1)}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
