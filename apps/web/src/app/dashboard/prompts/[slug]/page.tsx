"use client";

import { useState, useCallback, use } from "react";
import { Save, Play, Check } from "lucide-react";

interface Version {
  id: string;
  version: number;
  content: string;
  notes: string;
  createdAt: string;
  isActive: boolean;
}

const MOCK_VERSIONS: Version[] = [
  { id: "v3", version: 3, content: "Write a warm welcome email to {{name}} from {{company}}. Mention {{feature}} as the key benefit.", notes: "Added company variable", createdAt: "2 hours ago", isActive: true },
  { id: "v2", version: 2, content: "Write a welcome email to {{name}}. Highlight our main features.", notes: "Simplified prompt", createdAt: "1 day ago", isActive: false },
  { id: "v1", version: 1, content: "Write a welcome email to {{name}}.", notes: "Initial version", createdAt: "3 days ago", isActive: false },
];

const EXTRACT_VARS_RE = /\{\{(\w+)\}\}/g;

function extractVars(text: string): string[] {
  const vars: string[] = [];
  let match;
  const re = new RegExp(EXTRACT_VARS_RE.source, "g");
  while ((match = re.exec(text)) !== null) {
    if (!vars.includes(match[1])) vars.push(match[1]);
  }
  return vars;
}

function HighlightedPrompt({ text }: { text: string }) {
  const parts = text.split(/(\{\{\w+\}\})/g);
  return (
    <div
      className="p-3 rounded-lg text-sm font-mono leading-relaxed whitespace-pre-wrap min-h-[80px]"
      style={{ backgroundColor: "#0f0f1a", color: "#e2e8f0", border: "1px solid #2d2d4e" }}
    >
      {parts.map((part, i) =>
        /^\{\{\w+\}\}$/.test(part) ? (
          <span
            key={i}
            className="px-1 rounded"
            style={{ color: "#fbbf24", backgroundColor: "rgba(251,191,36,0.1)" }}
          >
            {part}
          </span>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </div>
  );
}

export default function PromptDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);

  const [systemPrompt, setSystemPrompt] = useState(
    "You are a helpful email writer working for {{company}}."
  );
  const [userPrompt, setUserPrompt] = useState(
    MOCK_VERSIONS[0].content
  );
  const [activeVersionId, setActiveVersionId] = useState("v3");
  const [versions, setVersions] = useState<Version[]>(MOCK_VERSIONS);
  const [testVars, setTestVars] = useState<Record<string, string>>({});
  const [testResult, setTestResult] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  const allText = systemPrompt + " " + userPrompt;
  const detectedVars = extractVars(allText);

  const handleTestRun = useCallback(async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/v1/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, variables: testVars }),
      });
      const data = await res.json();
      setTestResult(JSON.stringify(data, null, 2));
    } catch (err) {
      setTestResult(JSON.stringify({ error: "Request failed", details: String(err) }, null, 2));
    } finally {
      setTesting(false);
    }
  }, [slug, testVars]);

  const handleSaveVersion = useCallback(async () => {
    setSaving(true);
    try {
      await fetch(`/api/v1/prompts/${slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ systemPrompt, userPrompt }),
      });
      const nextVer = Math.max(...versions.map((v) => v.version)) + 1;
      const newVersion: Version = {
        id: `v${nextVer}`,
        version: nextVer,
        content: userPrompt,
        notes: "New version",
        createdAt: "just now",
        isActive: false,
      };
      setVersions((prev) => [newVersion, ...prev]);
      setSavedMsg(true);
      setTimeout(() => setSavedMsg(false), 2000);
    } catch {
      // handle error
    } finally {
      setSaving(false);
    }
  }, [slug, systemPrompt, userPrompt, versions]);

  const handleSetActive = useCallback((versionId: string) => {
    setActiveVersionId(versionId);
    setVersions((prev) =>
      prev.map((v) => ({ ...v, isActive: v.id === versionId }))
    );
  }, []);

  return (
    <div className="max-w-7xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold font-mono" style={{ color: "#a5b4fc" }}>
            {slug}
          </h1>
          <p className="text-sm mt-0.5" style={{ color: "#64748b" }}>
            Prompt editor · {versions.length} versions
          </p>
        </div>
        <div className="flex items-center gap-3">
          {savedMsg && (
            <span className="flex items-center gap-1 text-sm text-green-400">
              <Check size={14} /> Saved
            </span>
          )}
          <button
            onClick={handleSaveVersion}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white disabled:opacity-50"
            style={{ backgroundColor: "#6366f1" }}
          >
            <Save size={15} />
            {saving ? "Saving..." : "Save New Version"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEFT: Editor */}
        <div className="space-y-5">
          {/* System prompt */}
          <div>
            <label
              className="block text-xs font-medium uppercase tracking-wider mb-2"
              style={{ color: "#64748b" }}
            >
              System Prompt
            </label>
            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              rows={4}
              className="w-full px-3 py-2.5 rounded-lg text-sm font-mono resize-none"
              style={{
                backgroundColor: "#0f0f1a",
                border: "1px solid #2d2d4e",
                color: "#e2e8f0",
                outline: "none",
              }}
            />
            <HighlightedPrompt text={systemPrompt} />
          </div>

          {/* User prompt */}
          <div>
            <label
              className="block text-xs font-medium uppercase tracking-wider mb-2"
              style={{ color: "#64748b" }}
            >
              User Prompt
            </label>
            <textarea
              value={userPrompt}
              onChange={(e) => setUserPrompt(e.target.value)}
              rows={6}
              className="w-full px-3 py-2.5 rounded-lg text-sm font-mono resize-none"
              style={{
                backgroundColor: "#0f0f1a",
                border: "1px solid #2d2d4e",
                color: "#e2e8f0",
                outline: "none",
              }}
            />
            <HighlightedPrompt text={userPrompt} />
          </div>

          {/* Detected variables */}
          {detectedVars.length > 0 && (
            <div
              className="p-4 rounded-xl"
              style={{ backgroundColor: "#1a1a2e", border: "1px solid #2d2d4e" }}
            >
              <div className="text-xs font-medium mb-3 flex items-center gap-2" style={{ color: "#94a3b8" }}>
                Detected variables
                <div className="flex gap-1.5 flex-wrap">
                  {detectedVars.map((v) => (
                    <span
                      key={v}
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: "rgba(251,191,36,0.1)", color: "#fbbf24" }}
                    >
                      {`{{${v}}}`}
                    </span>
                  ))}
                </div>
              </div>
              <div className="space-y-2.5">
                {detectedVars.map((v) => (
                  <div key={v}>
                    <label className="block text-xs mb-1" style={{ color: "#64748b" }}>
                      {v}
                    </label>
                    <input
                      value={testVars[v] ?? ""}
                      onChange={(e) =>
                        setTestVars((prev) => ({ ...prev, [v]: e.target.value }))
                      }
                      placeholder={`Test value for ${v}`}
                      className="w-full px-3 py-2 rounded-lg text-sm"
                      style={{
                        backgroundColor: "#0f0f1a",
                        border: "1px solid #2d2d4e",
                        color: "#f1f5f9",
                        outline: "none",
                      }}
                    />
                  </div>
                ))}
              </div>
              <button
                onClick={handleTestRun}
                disabled={testing}
                className="mt-4 flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white disabled:opacity-50"
                style={{ backgroundColor: "#22c55e" }}
              >
                <Play size={14} />
                {testing ? "Running..." : "Test Run"}
              </button>
              {testResult && (
                <pre
                  className="mt-3 p-3 rounded-lg text-xs overflow-x-auto"
                  style={{
                    backgroundColor: "#0f0f1a",
                    color: "#a5b4fc",
                    border: "1px solid #2d2d4e",
                    maxHeight: "200px",
                    overflowY: "auto",
                  }}
                >
                  {testResult}
                </pre>
              )}
            </div>
          )}
        </div>

        {/* RIGHT: Version history */}
        <div>
          <label
            className="block text-xs font-medium uppercase tracking-wider mb-3"
            style={{ color: "#64748b" }}
          >
            Version History
          </label>
          <div className="relative">
            {/* Timeline line */}
            <div
              className="absolute left-4 top-0 bottom-0 w-0.5"
              style={{ backgroundColor: "#2d2d4e" }}
            />
            <div className="space-y-4">
              {versions.map((v) => (
                <div key={v.id} className="relative pl-10">
                  {/* Dot */}
                  <div
                    className="absolute left-2.5 top-4 w-3 h-3 rounded-full border-2 -translate-x-1/2"
                    style={{
                      backgroundColor: v.isActive ? "#6366f1" : "#1a1a2e",
                      borderColor: v.isActive ? "#6366f1" : "#2d2d4e",
                    }}
                  />

                  <div
                    className="p-4 rounded-xl"
                    style={{
                      backgroundColor: "#1a1a2e",
                      border: `1px solid ${v.isActive ? "#6366f1" : "#2d2d4e"}`,
                    }}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="text-xs font-bold px-2 py-0.5 rounded"
                          style={{ backgroundColor: "#0f0f1a", color: "#a5b4fc" }}
                        >
                          v{v.version}
                        </span>
                        {v.isActive && (
                          <span
                            className="text-xs px-2 py-0.5 rounded-full font-medium"
                            style={{ backgroundColor: "rgba(34,197,94,0.12)", color: "#22c55e" }}
                          >
                            Active
                          </span>
                        )}
                      </div>
                      <span className="text-xs" style={{ color: "#64748b" }}>
                        {v.createdAt}
                      </span>
                    </div>
                    <p className="text-xs mb-3 line-clamp-2" style={{ color: "#94a3b8" }}>
                      {v.content}
                    </p>
                    {v.notes && (
                      <p className="text-xs mb-3 italic" style={{ color: "#64748b" }}>
                        {v.notes}
                      </p>
                    )}
                    {!v.isActive && (
                      <button
                        onClick={() => handleSetActive(v.id)}
                        className="text-xs px-3 py-1.5 rounded-lg font-medium transition-colors"
                        style={{ border: "1px solid #6366f1", color: "#6366f1" }}
                      >
                        Set Active
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
