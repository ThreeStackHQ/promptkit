"use client";

import { useState } from "react";
import {
  FlaskConical,
  Plus,
  X,
  Loader2,
  Play,
  Pause,
  Trophy,
  CheckCircle,
} from "lucide-react";

interface ABTest {
  id: string;
  promptSlug: string;
  variantAVersion: number;
  variantBVersion: number;
  splitPercent: number;
  status: "running" | "paused" | "completed";
  winnerVersion?: number;
  startedAt: string;
}

// Mock data until a real /api/abtests endpoint is available
const MOCK_TESTS: ABTest[] = [];

function StatusBadge({ status }: { status: ABTest["status"] }) {
  const styles: Record<ABTest["status"], string> = {
    running: "bg-[#064e3b] text-[#10b981]",
    paused: "bg-[#713f12] text-[#fbbf24]",
    completed: "bg-[#2d3748] text-[#94a3b8]",
  };
  const icons: Record<ABTest["status"], React.ReactNode> = {
    running: <Play className="w-3 h-3" />,
    paused: <Pause className="w-3 h-3" />,
    completed: <CheckCircle className="w-3 h-3" />,
  };
  return (
    <span className={`flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold ${styles[status]}`}>
      {icons[status]}
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

export default function ABTestsPage() {
  const [tests] = useState<ABTest[]>(MOCK_TESTS);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    promptSlug: "",
    versionA: "1",
    versionB: "2",
    split: "50",
  });
  const [submitting, setSubmitting] = useState(false);

  const active = tests.filter((t) => t.status === "running").length;
  const completed = tests.filter((t) => t.status === "completed").length;

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 800));
    setSubmitting(false);
    setShowModal(false);
    alert("A/B test creation requires a POST /api/abtests endpoint (not yet implemented by Bolt).");
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#f1f5f9]">A/B Tests</h1>
          <p className="text-sm text-[#94a3b8] mt-0.5">Compare prompt versions to find what works best</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#8b5cf6] hover:bg-[#7c3aed] text-white rounded-lg text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create A/B Test
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-[#1e2333] border border-[#2d3748] rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-[#064e3b]">
              <Play className="w-4 h-4 text-[#10b981]" />
            </div>
            <span className="text-sm text-[#94a3b8]">Active Tests</span>
          </div>
          <p className="text-3xl font-bold text-[#f1f5f9]">{active}</p>
        </div>
        <div className="bg-[#1e2333] border border-[#2d3748] rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-[#2d3748]">
              <CheckCircle className="w-4 h-4 text-[#94a3b8]" />
            </div>
            <span className="text-sm text-[#94a3b8]">Completed</span>
          </div>
          <p className="text-3xl font-bold text-[#f1f5f9]">{completed}</p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-[#1e2333] border border-[#2d3748] rounded-xl">
        <div className="px-5 py-4 border-b border-[#2d3748]">
          <h2 className="font-semibold text-[#f1f5f9]">All Tests</h2>
        </div>

        {tests.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <FlaskConical className="w-12 h-12 text-[#2d3748]" />
            <p className="text-[#94a3b8] font-medium">No A/B tests yet</p>
            <p className="text-sm text-[#94a3b8] max-w-sm text-center">
              Create an A/B test to compare two versions of a prompt and find the winner.
            </p>
            <button
              onClick={() => setShowModal(true)}
              className="px-4 py-2 bg-[#8b5cf6] hover:bg-[#7c3aed] text-white rounded-lg text-sm font-medium transition-colors"
            >
              Create First Test
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#2d3748]">
                  {["Prompt", "Variant A", "Variant B", "Split", "Status", "Winner", "Started", ""].map((h) => (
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
                {tests.map((t) => (
                  <tr key={t.id} className="border-b border-[#2d3748] hover:bg-[#1a2030] transition-colors">
                    <td className="px-4 py-3 font-mono text-sm text-[#f1f5f9]">{t.promptSlug}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 bg-[#064e3b] text-[#10b981] rounded text-xs font-bold">
                        v{t.variantAVersion}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 bg-[#4c1d95] text-[#a78bfa] rounded text-xs font-bold">
                        v{t.variantBVersion}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#f1f5f9] text-sm">{t.splitPercent}/{100 - t.splitPercent}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="px-4 py-3">
                      {t.winnerVersion ? (
                        <span className="flex items-center gap-1 text-[#10b981] text-sm">
                          <Trophy className="w-3.5 h-3.5" />
                          v{t.winnerVersion}
                        </span>
                      ) : (
                        <span className="text-[#94a3b8] text-sm">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-[#94a3b8] text-xs">
                      {new Date(t.startedAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        {t.status === "running" && (
                          <button className="text-[#94a3b8] hover:text-[#fbbf24] transition-colors text-xs">
                            Pause
                          </button>
                        )}
                        {t.status === "paused" && (
                          <button className="text-[#94a3b8] hover:text-[#10b981] transition-colors text-xs">
                            Resume
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/70" onClick={() => setShowModal(false)} />
          <div className="relative bg-[#1e2333] border border-[#2d3748] rounded-2xl w-full max-w-md mx-4">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#2d3748]">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-5 h-5 text-[#8b5cf6]" />
                <h3 className="font-semibold text-[#f1f5f9]">Create A/B Test</h3>
              </div>
              <button onClick={() => setShowModal(false)} className="text-[#94a3b8] hover:text-[#f1f5f9]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#94a3b8] mb-1.5">Prompt Slug</label>
                <input
                  type="text"
                  value={form.promptSlug}
                  onChange={(e) => setForm({ ...form, promptSlug: e.target.value })}
                  placeholder="summarize-article"
                  className="w-full bg-[#0d1117] border border-[#2d3748] rounded-lg px-3 py-2.5 text-[#f1f5f9] text-sm font-mono placeholder-[#4a5568] focus:outline-none focus:border-[#8b5cf6] transition-colors"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#94a3b8] mb-1.5">Variant A Version</label>
                  <input
                    type="number"
                    min={1}
                    value={form.versionA}
                    onChange={(e) => setForm({ ...form, versionA: e.target.value })}
                    className="w-full bg-[#0d1117] border border-[#2d3748] rounded-lg px-3 py-2.5 text-[#f1f5f9] text-sm focus:outline-none focus:border-[#10b981] transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#94a3b8] mb-1.5">Variant B Version</label>
                  <input
                    type="number"
                    min={1}
                    value={form.versionB}
                    onChange={(e) => setForm({ ...form, versionB: e.target.value })}
                    className="w-full bg-[#0d1117] border border-[#2d3748] rounded-lg px-3 py-2.5 text-[#f1f5f9] text-sm focus:outline-none focus:border-[#8b5cf6] transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#94a3b8] mb-1.5">
                  Split % (A / B) — A gets {form.split}%, B gets {100 - parseInt(form.split || "50")}%
                </label>
                <input
                  type="range"
                  min={10}
                  max={90}
                  step={10}
                  value={form.split}
                  onChange={(e) => setForm({ ...form, split: e.target.value })}
                  className="w-full accent-[#8b5cf6]"
                />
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
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-[#8b5cf6] hover:bg-[#7c3aed] disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Create Test
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
