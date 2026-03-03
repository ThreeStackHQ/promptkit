"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Play, Clock, X, Plus } from "lucide-react";

interface Prompt {
  id: string;
  slug: string;
  model: string;
  activeVersion: number;
  callsToday: number;
  maxCalls: number;
  lastUsed: string;
}

const MOCK_PROMPTS: Prompt[] = [
  { id: "1", slug: "welcome-email", model: "gpt-4o-mini", activeVersion: 3, callsToday: 142, maxCalls: 200, lastUsed: "2 min ago" },
  { id: "2", slug: "summarize-article", model: "gpt-4o", activeVersion: 1, callsToday: 87, maxCalls: 200, lastUsed: "5 min ago" },
  { id: "3", slug: "support-reply", model: "claude-3-5-haiku", activeVersion: 2, callsToday: 54, maxCalls: 200, lastUsed: "11 min ago" },
  { id: "4", slug: "onboarding-tip", model: "gpt-4o-mini", activeVersion: 1, callsToday: 23, maxCalls: 200, lastUsed: "1 hr ago" },
  { id: "5", slug: "changelog-summary", model: "claude-3-5-sonnet", activeVersion: 1, callsToday: 8, maxCalls: 200, lastUsed: "3 hr ago" },
];

const MODEL_COLORS: Record<string, { bg: string; text: string }> = {
  "gpt-4o-mini": { bg: "rgba(34,197,94,0.12)", text: "#22c55e" },
  "gpt-4o": { bg: "rgba(99,102,241,0.12)", text: "#818cf8" },
  "claude-3-5-haiku": { bg: "rgba(251,191,36,0.12)", text: "#fbbf24" },
  "claude-3-5-sonnet": { bg: "rgba(168,85,247,0.12)", text: "#c084fc" },
};

const MODELS = ["gpt-4o-mini", "gpt-4o", "claude-3-5-haiku", "claude-3-5-sonnet"];

function SlugError(msg: string) {
  return (
    <span className="text-xs text-red-400">{msg}</span>
  );
}

export default function PromptsPage() {
  const router = useRouter();
  const [slideOver, setSlideOver] = useState(false);
  const [slug, setSlug] = useState("");
  const [slugError, setSlugError] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("");
  const [userPrompt, setUserPrompt] = useState("");
  const [model, setModel] = useState("gpt-4o-mini");
  const [submitting, setSubmitting] = useState(false);

  const validateSlug = (value: string) => {
    if (!value) return "Slug is required";
    if (!/^[a-z0-9-]+$/.test(value)) return "Only lowercase letters, numbers, and hyphens";
    if (value.startsWith("-") || value.endsWith("-")) return "Cannot start or end with a hyphen";
    return "";
  };

  const handleSlugChange = (value: string) => {
    setSlug(value);
    setSlugError(validateSlug(value));
  };

  const handleCreate = async () => {
    const err = validateSlug(slug);
    if (err) { setSlugError(err); return; }
    setSubmitting(true);
    try {
      await fetch("/api/prompts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, systemPrompt, userPrompt, model }),
      });
      setSlideOver(false);
      setSlug(""); setSystemPrompt(""); setUserPrompt(""); setModel("gpt-4o-mini");
    } catch {
      // handle error
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "#f1f5f9" }}>Prompts</h1>
          <p className="text-sm mt-1" style={{ color: "#64748b" }}>
            {MOCK_PROMPTS.length} prompts in your workspace
          </p>
        </div>
        <button
          onClick={() => setSlideOver(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white"
          style={{ backgroundColor: "#6366f1" }}
        >
          <Plus size={16} />
          New Prompt
        </button>
      </div>

      {/* Table */}
      <div
        className="rounded-xl overflow-hidden"
        style={{ backgroundColor: "#1a1a2e", border: "1px solid #2d2d4e" }}
      >
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderBottom: "1px solid #2d2d4e" }}>
              {["Slug", "Model", "Version", "Calls Today", "Last Used", "Actions"].map((h) => (
                <th
                  key={h}
                  className="text-left px-5 py-3.5 font-medium text-xs uppercase tracking-wider"
                  style={{ color: "#64748b" }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y" style={{ borderColor: "#2d2d4e" }}>
            {MOCK_PROMPTS.map((p) => {
              const modelStyle = MODEL_COLORS[p.model] ?? { bg: "rgba(100,116,139,0.12)", text: "#94a3b8" };
              const callPct = Math.min(100, (p.callsToday / p.maxCalls) * 100);
              return (
                <tr key={p.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-5 py-3.5">
                    <span
                      className="font-mono text-xs px-2 py-1 rounded"
                      style={{ backgroundColor: "#0f0f1a", color: "#a5b4fc" }}
                    >
                      {p.slug}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{ backgroundColor: modelStyle.bg, color: modelStyle.text }}
                    >
                      {p.model}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="text-xs font-medium" style={{ color: "#94a3b8" }}>
                      v{p.activeVersion}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm" style={{ color: "#e2e8f0" }}>{p.callsToday}</span>
                      <div
                        className="w-16 h-1.5 rounded-full overflow-hidden"
                        style={{ backgroundColor: "#2d2d4e" }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${callPct}%`, backgroundColor: "#6366f1" }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-sm" style={{ color: "#64748b" }}>
                    {p.lastUsed}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => router.push(`/dashboard/prompts/${p.slug}`)}
                        className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                        style={{ color: "#64748b" }}
                        title="Edit"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => router.push(`/dashboard/prompts/${p.slug}`)}
                        className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                        style={{ color: "#64748b" }}
                        title="Run"
                      >
                        <Play size={15} />
                      </button>
                      <button
                        className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                        style={{ color: "#64748b" }}
                        title="History"
                      >
                        <Clock size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Slide-over modal */}
      {slideOver && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="flex-1"
            style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
            onClick={() => setSlideOver(false)}
          />
          <div
            className="w-full max-w-sm flex flex-col"
            style={{ backgroundColor: "#1a1a2e", borderLeft: "1px solid #2d2d4e" }}
          >
            {/* Header */}
            <div
              className="px-6 py-4 border-b flex items-center justify-between flex-shrink-0"
              style={{ borderColor: "#2d2d4e" }}
            >
              <h2 className="font-semibold" style={{ color: "#f1f5f9" }}>
                New Prompt
              </h2>
              <button onClick={() => setSlideOver(false)} style={{ color: "#64748b" }}>
                <X size={20} />
              </button>
            </div>

            {/* Form */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {/* Slug */}
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: "#94a3b8" }}>
                  Slug <span className="text-red-400">*</span>
                </label>
                <input
                  value={slug}
                  onChange={(e) => handleSlugChange(e.target.value)}
                  placeholder="welcome-email"
                  className="w-full px-3 py-2 rounded-lg text-sm font-mono"
                  style={{
                    backgroundColor: "#0f0f1a",
                    border: `1px solid ${slugError ? "#ef4444" : "#2d2d4e"}`,
                    color: "#f1f5f9",
                    outline: "none",
                  }}
                />
                {slugError && (
                  <p className="mt-1 text-xs" style={{ color: "#ef4444" }}>{slugError}</p>
                )}
                <p className="mt-1 text-xs" style={{ color: "#64748b" }}>
                  Lowercase letters, numbers, hyphens only
                </p>
              </div>

              {/* Model */}
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: "#94a3b8" }}>
                  Model
                </label>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm"
                  style={{
                    backgroundColor: "#0f0f1a",
                    border: "1px solid #2d2d4e",
                    color: "#f1f5f9",
                    outline: "none",
                  }}
                >
                  {MODELS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              {/* System prompt */}
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: "#94a3b8" }}>
                  System Prompt
                </label>
                <textarea
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                  rows={4}
                  placeholder="You are a helpful assistant..."
                  className="w-full px-3 py-2 rounded-lg text-sm font-mono resize-none"
                  style={{
                    backgroundColor: "#0f0f1a",
                    border: "1px solid #2d2d4e",
                    color: "#f1f5f9",
                    outline: "none",
                  }}
                />
              </div>

              {/* User prompt */}
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: "#94a3b8" }}>
                  User Prompt
                </label>
                <textarea
                  value={userPrompt}
                  onChange={(e) => setUserPrompt(e.target.value)}
                  rows={4}
                  placeholder="Write an email to {{name}} about {{topic}}..."
                  className="w-full px-3 py-2 rounded-lg text-sm font-mono resize-none"
                  style={{
                    backgroundColor: "#0f0f1a",
                    border: "1px solid #2d2d4e",
                    color: "#f1f5f9",
                    outline: "none",
                  }}
                />
                <p className="mt-1 text-xs" style={{ color: "#64748b" }}>
                  Use {"{{variable}}"} syntax for variables
                </p>
              </div>
            </div>

            {/* Footer */}
            <div
              className="p-4 border-t flex gap-3"
              style={{ borderColor: "#2d2d4e" }}
            >
              <button
                onClick={() => setSlideOver(false)}
                className="flex-1 px-4 py-2 rounded-lg text-sm"
                style={{ border: "1px solid #2d2d4e", color: "#94a3b8" }}
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                disabled={submitting}
                className="flex-1 px-4 py-2 rounded-lg text-sm font-medium text-white disabled:opacity-50"
                style={{ backgroundColor: "#6366f1" }}
              >
                {submitting ? "Creating..." : "Create Prompt"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
