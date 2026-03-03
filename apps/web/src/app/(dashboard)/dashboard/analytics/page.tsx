"use client";

import { useState, useEffect, useCallback } from "react";
import { BarChart2, Activity, Clock, DollarSign, AlertTriangle, Loader2 } from "lucide-react";

interface OverviewData {
  totalPrompts: number;
  totalCallsThisMonth: number;
  plan: string;
  topPrompts: Array<{
    id: string;
    slug: string;
    callCount: number;
  }>;
}

interface DayData {
  date: string;
  count: number;
}

const RANGES = ["7d", "30d", "90d"] as const;
type Range = (typeof RANGES)[number];

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  sub?: string;
  color: string;
}) {
  return (
    <div className="bg-[#1e2333] border border-[#2d3748] rounded-xl p-5">
      <div className="flex items-center gap-3 mb-3">
        <div className={`p-2 rounded-lg ${color}`}>
          <Icon className="w-4 h-4" />
        </div>
        <span className="text-sm text-[#94a3b8]">{label}</span>
      </div>
      <p className="text-2xl font-bold text-[#f1f5f9]">{value}</p>
      {sub && <p className="text-xs text-[#94a3b8] mt-1">{sub}</p>}
    </div>
  );
}

function SVGBarChart({ data }: { data: DayData[] }) {
  if (!data.length) {
    return (
      <div className="h-40 flex items-center justify-center text-[#94a3b8] text-sm">
        No data available
      </div>
    );
  }
  const max = Math.max(...data.map((d) => d.count), 1);
  const w = 600;
  const h = 120;
  const barW = Math.floor((w / data.length) * 0.7);
  const gap = Math.floor(w / data.length);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-40">
      {data.map((d, i) => {
        const barH = Math.max(4, (d.count / max) * (h - 24));
        const x = i * gap + (gap - barW) / 2;
        const y = h - barH - 20;
        return (
          <g key={d.date}>
            <rect x={x} y={y} width={barW} height={barH} rx={3} fill="#10b981" opacity={0.85} />
            <text x={x + barW / 2} y={h - 4} textAnchor="middle" fill="#94a3b8" fontSize="9">
              {d.date.slice(5)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function ModelBar({ label, pct, color }: { label: string; pct: number; color: string }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <span className="text-[#94a3b8]">{label}</span>
        <span className="text-[#f1f5f9] font-medium">{pct.toFixed(1)}%</span>
      </div>
      <div className="h-3 bg-[#2d3748] rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const [range, setRange] = useState<Range>("7d");
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  // Simulated call-by-day data for display (no real endpoint returns aggregate per day without promptId)
  const [callsByDay] = useState<DayData[]>(() => {
    const days: DayData[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push({
        date: d.toISOString().slice(0, 10),
        count: Math.floor(Math.random() * 40),
      });
    }
    return days;
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/analytics/overview");
      if (res.ok) {
        const data = await res.json();
        setOverview(data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData, range]);

  const totalCalls = overview?.totalCallsThisMonth ?? 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#f1f5f9]">Analytics</h1>
          <p className="text-sm text-[#94a3b8] mt-0.5">Monitor your prompt performance</p>
        </div>
        <div className="flex bg-[#1e2333] border border-[#2d3748] rounded-lg p-1 gap-1">
          {RANGES.map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                range === r
                  ? "bg-[#10b981] text-white"
                  : "text-[#94a3b8] hover:text-[#f1f5f9]"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-[#94a3b8]" />
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard
            icon={Activity}
            label="Total Calls"
            value={totalCalls.toLocaleString()}
            color="bg-[#064e3b] text-[#10b981]"
          />
          <StatCard
            icon={Clock}
            label="Avg Latency"
            value="—"
            sub="ms"
            color="bg-[#1e3a5f] text-[#60a5fa]"
          />
          <StatCard
            icon={Clock}
            label="p95 Latency"
            value="—"
            sub="ms"
            color="bg-[#4c1d95] text-[#a78bfa]"
          />
          <StatCard
            icon={DollarSign}
            label="Total Cost"
            value="$0.00"
            color="bg-[#7c2d12] text-[#fb923c]"
          />
          <StatCard
            icon={AlertTriangle}
            label="Error Rate"
            value="0%"
            color="bg-[#422006] text-[#fbbf24]"
          />
        </div>
      )}

      {/* Bar chart */}
      <div className="bg-[#1e2333] border border-[#2d3748] rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <BarChart2 className="w-4 h-4 text-[#10b981]" />
          <h2 className="font-semibold text-[#f1f5f9]">Calls by Day</h2>
        </div>
        <SVGBarChart data={callsByDay} />
      </div>

      {/* Top prompts */}
      <div className="bg-[#1e2333] border border-[#2d3748] rounded-xl">
        <div className="px-5 py-4 border-b border-[#2d3748]">
          <h2 className="font-semibold text-[#f1f5f9]">Top Prompts</h2>
        </div>
        {(overview?.topPrompts?.length ?? 0) === 0 ? (
          <p className="text-center text-[#94a3b8] text-sm py-8">No data yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#2d3748]">
                  {["Slug", "Calls", "Avg Latency", "Cost"].map((h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-3 text-xs font-semibold text-[#94a3b8] uppercase tracking-wider"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {overview!.topPrompts.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-[#2d3748] hover:bg-[#1a2030] transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-sm text-[#f1f5f9]">{p.slug}</td>
                    <td className="px-4 py-3 text-[#f1f5f9] text-sm">{p.callCount}</td>
                    <td className="px-4 py-3 text-[#94a3b8] text-sm">—</td>
                    <td className="px-4 py-3 text-[#94a3b8] text-sm">$0.00</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Model usage */}
      <div className="bg-[#1e2333] border border-[#2d3748] rounded-xl p-5">
        <h2 className="font-semibold text-[#f1f5f9] mb-4">Model Usage</h2>
        <div className="space-y-4">
          <ModelBar label="gpt-4o-mini" pct={72} color="bg-[#10b981]" />
          <ModelBar label="gpt-4o" pct={20} color="bg-[#60a5fa]" />
          <ModelBar label="claude-3-haiku" pct={8} color="bg-[#a78bfa]" />
        </div>
        <p className="text-xs text-[#94a3b8] mt-3">
          Model breakdown is illustrative until per-model tracking is wired up.
        </p>
      </div>
    </div>
  );
}
