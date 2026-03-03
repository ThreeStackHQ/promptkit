"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle,
  FlaskConical,
  Loader2,
  Clock,
  BarChart2,
} from "lucide-react";

interface PromptVersion {
  id: string;
  version: number;
  content: string;
  variables: string[];
  notes?: string;
  createdAt: string;
}

interface Prompt {
  id: string;
  slug: string;
  description?: string;
  model: string;
  activeVersionId?: string;
  abTestId?: string;
  createdAt: string;
  updatedAt: string;
}

interface AnalyticsDay {
  date: string;
  count: number;
}

function ModelBadge({ model }: { model: string }) {
  const styles: Record<string, string> = {
    "gpt-4o-mini": "bg-[#064e3b] text-[#10b981]",
    "gpt-4o": "bg-[#1e3a5f] text-[#60a5fa]",
    "claude-3-haiku": "bg-[#4c1d95] text-[#a78bfa]",
  };
  const cls = styles[model] ?? "bg-[#2d3748] text-[#94a3b8]";
  return <span className={`px-2 py-0.5 rounded text-xs font-mono ${cls}`}>{model}</span>;
}

function SVGBarChart({ data }: { data: AnalyticsDay[] }) {
  if (!data.length) return null;
  const max = Math.max(...data.map((d) => d.count), 1);
  const w = 400;
  const h = 100;
  const barW = Math.floor(w / data.length) - 4;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-24">
      {data.map((d, i) => {
        const barH = Math.max(4, (d.count / max) * (h - 20));
        const x = i * (w / data.length) + 2;
        const y = h - barH - 16;
        return (
          <g key={d.date}>
            <rect x={x} y={y} width={barW} height={barH} rx={2} fill="#10b981" opacity={0.8} />
            <text
              x={x + barW / 2}
              y={h - 2}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="8"
            >
              {d.date.slice(5)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function PromptDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [versions, setVersions] = useState<PromptVersion[]>([]);
  const [analytics, setAnalytics] = useState<{ callsByDay: AnalyticsDay[]; totalCalls: number; avgLatencyMs: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        // Fetch from list (no individual route exposed by Bolt)
        const [listRes, analyticsRes] = await Promise.all([
          fetch("/api/prompts"),
          fetch(`/api/analytics?promptId=${id}&period=7d`),
        ]);
        const listData = await listRes.json();
        const found = (listData.prompts ?? []).find((p: Prompt) => p.id === id);
        if (found) setPrompt(found);

        if (analyticsRes.ok) {
          const aData = await analyticsRes.json();
          setAnalytics(aData);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  async function setActive(versionId: string) {
    const res = await fetch(`/api/prompts/${id}/active`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ activeVersionId: versionId }),
    });
    if (res.ok) {
      setPrompt((p) => p ? { ...p, activeVersionId: versionId } : p);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-[#94a3b8]" />
      </div>
    );
  }

  if (!prompt) {
    return (
      <div className="text-center py-20">
        <p className="text-[#94a3b8]">Prompt not found.</p>
        <Link href="/dashboard" className="text-[#10b981] hover:underline text-sm mt-2 block">
          ← Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/dashboard"
          className="text-[#94a3b8] hover:text-[#f1f5f9] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-xl font-bold text-[#f1f5f9] font-mono">{prompt.slug}</h1>
            <ModelBadge model={prompt.model} />
            {prompt.abTestId && (
              <span className="flex items-center gap-1 px-2 py-0.5 bg-[#4c1d95] text-[#a78bfa] rounded text-xs">
                <FlaskConical className="w-3 h-3" />
                A/B Active
              </span>
            )}
          </div>
          {prompt.description && (
            <p className="text-sm text-[#94a3b8] mt-0.5">{prompt.description}</p>
          )}
        </div>
      </div>

      {/* Analytics chart */}
      {analytics && (
        <div className="bg-[#1e2333] border border-[#2d3748] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-[#10b981]" />
              <h2 className="font-semibold text-[#f1f5f9]">Usage — Last 7 Days</h2>
            </div>
            <div className="flex gap-6 text-sm">
              <div>
                <span className="text-[#94a3b8]">Total Calls </span>
                <span className="text-[#f1f5f9] font-semibold">{analytics.totalCalls}</span>
              </div>
              <div>
                <span className="text-[#94a3b8]">Avg Latency </span>
                <span className="text-[#f1f5f9] font-semibold">{analytics.avgLatencyMs}ms</span>
              </div>
            </div>
          </div>
          {analytics.callsByDay.length > 0 ? (
            <SVGBarChart data={analytics.callsByDay} />
          ) : (
            <p className="text-sm text-[#94a3b8] text-center py-6">No calls in the last 7 days</p>
          )}
        </div>
      )}

      {/* Active Version */}
      {prompt.activeVersionId && versions.length > 0 && (
        <div className="bg-[#1e2333] border border-[#10b981]/30 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle className="w-4 h-4 text-[#10b981]" />
            <h2 className="font-semibold text-[#f1f5f9]">Active Version</h2>
          </div>
          {(() => {
            const active = versions.find((v) => v.id === prompt.activeVersionId);
            if (!active) return null;
            return (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2 py-0.5 bg-[#10b981] text-white rounded text-xs font-bold">
                    v{active.version}
                  </span>
                  {active.variables.length > 0 && (
                    <div className="flex gap-1">
                      {active.variables.map((v) => (
                        <span key={v} className="px-1.5 py-0.5 bg-[#2d3748] text-[#94a3b8] rounded text-xs font-mono">
                          {"{{"}{v}{"}}"}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <pre className="bg-[#0d1117] border border-[#2d3748] rounded-lg p-4 text-sm text-[#f1f5f9] font-mono whitespace-pre-wrap overflow-x-auto">
                  {active.content}
                </pre>
              </div>
            );
          })()}
        </div>
      )}

      {/* No versions from API yet */}
      {versions.length === 0 && (
        <div className="bg-[#1e2333] border border-[#2d3748] rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-[#94a3b8]" />
            <h2 className="font-semibold text-[#f1f5f9]">Version History</h2>
          </div>
          <p className="text-sm text-[#94a3b8] text-center py-4">
            Version history requires a dedicated API endpoint. Prompt was created on{" "}
            {new Date(prompt.createdAt).toLocaleDateString()}.
          </p>
          <div className="bg-[#0d1117] border border-[#2d3748] rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="px-2 py-0.5 bg-[#10b981] text-white rounded text-xs font-bold">v1</span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#94a3b8]">{new Date(prompt.createdAt).toLocaleDateString()}</span>
                <span className="px-2 py-0.5 bg-[#064e3b] text-[#10b981] rounded text-xs">Active</span>
              </div>
            </div>
            <p className="text-sm text-[#94a3b8]">Initial version</p>
          </div>
        </div>
      )}

      {/* A/B Test status */}
      {prompt.abTestId && (
        <div className="bg-[#4c1d95]/20 border border-[#8b5cf6]/30 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-2">
            <FlaskConical className="w-4 h-4 text-[#8b5cf6]" />
            <h2 className="font-semibold text-[#f1f5f9]">A/B Test Running</h2>
          </div>
          <p className="text-sm text-[#94a3b8]">
            This prompt has an active A/B test.{" "}
            <Link href="/dashboard/abtests" className="text-[#8b5cf6] hover:underline">
              View A/B Tests →
            </Link>
          </p>
        </div>
      )}
    </div>
  );
}
