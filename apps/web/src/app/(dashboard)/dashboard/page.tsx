"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Zap,
  Plus,
  Pencil,
  Copy,
  Trash2,
  ExternalLink,
  Check,
  X,
  Loader2,
  FileText,
  Activity,
  Clock,
  DollarSign,
} from "lucide-react";
import Link from "next/link";

interface Prompt {
  id: string;
  slug: string;
  description?: string;
  model: string;
  activeVersionId?: string;
  versionCount: number;
  callsToday: number;
  createdAt: string;
  updatedAt: string;
}

interface OverviewData {
  totalPrompts: number;
  totalCallsThisMonth: number;
  plan: string;
  topPrompts: Array<{ id: string; slug: string; callCount: number }>;
}

function ModelBadge({ model }: { model: string }) {
  const styles: Record<string, string> = {
    "gpt-4o-mini": "bg-[#064e3b] text-[#10b981]",
    "gpt-4o": "bg-[#1e3a5f] text-[#60a5fa]",
    "claude-3-haiku": "bg-[#4c1d95] text-[#a78bfa]",
  };
  const cls = styles[model] ?? "bg-[#2d3748] text-[#94a3b8]";
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-mono ${cls}`}>
      {model}
    </span>
  );
}

function StatusBadge({ active }: { active: boolean }) {
  return active ? (
    <span className="px-2 py-0.5 rounded text-xs font-semibold bg-[#064e3b] text-[#10b981]">
      Active
    </span>
  ) : (
    <span className="px-2 py-0.5 rounded text-xs font-semibold bg-[#2d3748] text-[#94a3b8]">
      Draft
    </span>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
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
    </div>
  );
}

const MODELS = ["gpt-4o-mini", "gpt-4o", "claude-3-haiku"] as const;

export default function DashboardPage() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [apiKey, setApiKey] = useState("sk_...????");
  const [keyCopied, setKeyCopied] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    slug: "",
    description: "",
    model: "gpt-4o-mini",
    content: "",
    variables: "",
  });
  const [formError, setFormError] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [promptsRes, overviewRes, wsRes] = await Promise.all([
        fetch("/api/prompts"),
        fetch("/api/analytics/overview"),
        fetch("/api/auth/workspace"),
      ]);
      const promptsData = await promptsRes.json();
      const overviewData = await overviewRes.json();
      const wsData = await wsRes.json();
      setPrompts(promptsData.prompts ?? []);
      setOverview(overviewData);
      if (wsData.apiKeyDisplay) setApiKey(wsData.apiKeyDisplay);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  async function copyKey() {
    await navigator.clipboard.writeText(apiKey);
    setKeyCopied(true);
    setTimeout(() => setKeyCopied(false), 2000);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    if (!form.slug || !form.content) {
      setFormError("Slug and prompt content are required.");
      return;
    }
    setSubmitting(true);
    try {
      const vars = form.variables
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean);
      const res = await fetch("/api/prompts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: form.slug,
          description: form.description || undefined,
          model: form.model,
          content: form.content,
          variables: vars,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error ?? "Failed to create prompt");
        return;
      }
      setShowModal(false);
      setForm({ slug: "", description: "", model: "gpt-4o-mini", content: "", variables: "" });
      fetchData();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this prompt? This cannot be undone.")) return;
    await fetch(`/api/prompts/${id}`, { method: "DELETE" });
    fetchData();
  }

  const totalCalls = prompts.reduce((s, p) => s + (p.callsToday ?? 0), 0);

  return (
    <div className="space-y-6">
      {/* API Key Banner */}
      <div className="bg-[#1e2333] border border-[#2d3748] rounded-xl px-5 py-4 flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-0">
          <span className="text-sm text-[#94a3b8] mr-2">Your API Key:</span>
          <span className="font-mono text-sm text-[#f1f5f9]">{apiKey}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={copyKey}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#2d3748] hover:bg-[#374151] text-[#f1f5f9] rounded-lg text-sm transition-colors"
          >
            {keyCopied ? <Check className="w-3.5 h-3.5 text-[#10b981]" /> : <Copy className="w-3.5 h-3.5" />}
            {keyCopied ? "Copied!" : "Copy"}
          </button>
          <Link
            href="/dashboard/api-keys"
            className="flex items-center gap-1 px-3 py-1.5 bg-[#2d3748] hover:bg-[#374151] text-[#94a3b8] rounded-lg text-sm transition-colors"
          >
            Docs
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={FileText}
          label="Total Prompts"
          value={loading ? "—" : (overview?.totalPrompts ?? prompts.length)}
          color="bg-[#064e3b] text-[#10b981]"
        />
        <StatCard
          icon={Activity}
          label="API Calls Today"
          value={loading ? "—" : totalCalls}
          color="bg-[#1e3a5f] text-[#60a5fa]"
        />
        <StatCard
          icon={Clock}
          label="Avg Latency (ms)"
          value={loading ? "—" : "—"}
          color="bg-[#4c1d95] text-[#a78bfa]"
        />
        <StatCard
          icon={DollarSign}
          label="Cost This Month"
          value={loading ? "—" : "$0.00"}
          color="bg-[#7c2d12] text-[#fb923c]"
        />
      </div>

      {/* Prompts Table */}
      <div className="bg-[#1e2333] border border-[#2d3748] rounded-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#2d3748]">
          <h2 className="font-semibold text-[#f1f5f9]">Prompts</h2>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-[#10b981] hover:bg-[#059669] text-white rounded-lg text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Prompt
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-6 h-6 animate-spin text-[#94a3b8]" />
          </div>
        ) : prompts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Zap className="w-10 h-10 text-[#2d3748]" />
            <p className="text-[#94a3b8] font-medium">Create your first prompt</p>
            <button
              onClick={() => setShowModal(true)}
              className="px-4 py-2 bg-[#10b981] hover:bg-[#059669] text-white rounded-lg text-sm font-medium transition-colors"
            >
              Get Started
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#2d3748]">
                  {["Name / Slug", "Model", "Status", "Versions", "Calls Today", "Est. Cost", "Updated", ""].map(
                    (h) => (
                      <th
                        key={h}
                        className="text-left px-4 py-3 text-xs font-semibold text-[#94a3b8] uppercase tracking-wider"
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {prompts.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-[#2d3748] hover:bg-[#1a2030] transition-colors"
                  >
                    <td className="px-4 py-3">
                      <Link
                        href={`/dashboard/prompts/${p.id}`}
                        className="text-[#f1f5f9] font-mono text-sm hover:text-[#10b981] transition-colors"
                      >
                        {p.slug}
                      </Link>
                      {p.description && (
                        <p className="text-xs text-[#94a3b8] mt-0.5 truncate max-w-[200px]">
                          {p.description}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <ModelBadge model={p.model} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge active={!!p.activeVersionId} />
                    </td>
                    <td className="px-4 py-3 text-[#f1f5f9] text-sm">{p.versionCount}</td>
                    <td className="px-4 py-3 text-[#f1f5f9] text-sm">{p.callsToday}</td>
                    <td className="px-4 py-3 text-[#94a3b8] text-sm">$0.00</td>
                    <td className="px-4 py-3 text-[#94a3b8] text-xs">
                      {new Date(p.updatedAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/dashboard/prompts/${p.id}`}
                          className="text-[#94a3b8] hover:text-[#10b981] transition-colors"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </Link>
                        <button
                          className="text-[#94a3b8] hover:text-[#60a5fa] transition-colors"
                          title="Duplicate"
                          onClick={async () => {
                            const pr = prompts.find((x) => x.id === p.id);
                            if (!pr) return;
                            alert("Duplicate not yet implemented");
                          }}
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button
                          className="text-[#94a3b8] hover:text-red-400 transition-colors"
                          title="Delete"
                          onClick={() => handleDelete(p.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* New Prompt Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/70" onClick={() => setShowModal(false)} />
          <div className="relative bg-[#1e2333] border border-[#2d3748] rounded-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#2d3748]">
              <h3 className="font-semibold text-[#f1f5f9]">New Prompt</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-[#94a3b8] hover:text-[#f1f5f9]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              {formError && (
                <div className="bg-red-900/30 border border-red-700 rounded-lg px-4 py-3 text-sm text-red-400">
                  {formError}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-[#94a3b8] mb-1.5">
                  Slug <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="summarize-article"
                  className="w-full bg-[#0d1117] border border-[#2d3748] rounded-lg px-3 py-2.5 text-[#f1f5f9] text-sm font-mono placeholder-[#4a5568] focus:outline-none focus:border-[#10b981] transition-colors"
                  pattern="[a-z0-9-]+"
                  title="Lowercase letters, numbers, and hyphens only"
                />
                <p className="text-xs text-[#94a3b8] mt-1">Lowercase letters, numbers, hyphens</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#94a3b8] mb-1.5">
                  Description
                </label>
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Summarizes a news article"
                  className="w-full bg-[#0d1117] border border-[#2d3748] rounded-lg px-3 py-2.5 text-[#f1f5f9] text-sm placeholder-[#4a5568] focus:outline-none focus:border-[#10b981] transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#94a3b8] mb-1.5">Model</label>
                <select
                  value={form.model}
                  onChange={(e) => setForm({ ...form, model: e.target.value })}
                  className="w-full bg-[#0d1117] border border-[#2d3748] rounded-lg px-3 py-2.5 text-[#f1f5f9] text-sm focus:outline-none focus:border-[#10b981] transition-colors"
                >
                  {MODELS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#94a3b8] mb-1.5">
                  System Prompt <span className="text-red-400">*</span>
                </label>
                <textarea
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  rows={5}
                  placeholder="You are a helpful assistant. Summarize the following article: {{content}}"
                  className="w-full bg-[#0d1117] border border-[#2d3748] rounded-lg px-3 py-2.5 text-[#f1f5f9] text-sm font-mono placeholder-[#4a5568] focus:outline-none focus:border-[#10b981] transition-colors resize-none"
                />
                <p className="text-xs text-[#94a3b8] mt-1">
                  Use <code className="text-[#10b981]">{"{{variable}}"}</code> syntax for dynamic variables
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#94a3b8] mb-1.5">
                  Variables
                </label>
                <input
                  type="text"
                  value={form.variables}
                  onChange={(e) => setForm({ ...form, variables: e.target.value })}
                  placeholder="content, tone, language"
                  className="w-full bg-[#0d1117] border border-[#2d3748] rounded-lg px-3 py-2.5 text-[#f1f5f9] text-sm placeholder-[#4a5568] focus:outline-none focus:border-[#10b981] transition-colors"
                />
                <p className="text-xs text-[#94a3b8] mt-1">Comma-separated list</p>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2.5 bg-[#2d3748] hover:bg-[#374151] text-[#f1f5f9] rounded-lg text-sm font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-[#10b981] hover:bg-[#059669] disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Create Prompt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
