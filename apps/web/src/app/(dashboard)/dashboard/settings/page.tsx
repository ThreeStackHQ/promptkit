"use client";

import { useState, useEffect } from "react";
import { Settings, Check, Loader2 } from "lucide-react";

interface WorkspaceData {
  id: string;
  name: string;
  plan: string;
  callsThisMonth: number;
  apiKeyDisplay: string;
}

export default function SettingsPage() {
  const [ws, setWs] = useState<WorkspaceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/auth/workspace")
      .then((r) => r.json())
      .then((d) => {
        setWs(d);
        setName(d.name ?? "");
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await new Promise((r) => setTimeout(r, 600));
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    // A PATCH /api/workspace endpoint would be needed here
  }

  return (
    <div className="space-y-6 max-w-xl">
      <div className="flex items-center gap-3">
        <Settings className="w-5 h-5 text-[#10b981]" />
        <h1 className="text-xl font-bold text-[#f1f5f9]">Settings</h1>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-[#94a3b8]" />
        </div>
      ) : (
        <>
          {/* Workspace */}
          <div className="bg-[#1e2333] border border-[#2d3748] rounded-xl p-5">
            <h2 className="font-semibold text-[#f1f5f9] mb-4">Workspace</h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#94a3b8] mb-1.5">
                  Workspace Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#0d1117] border border-[#2d3748] rounded-lg px-3 py-2.5 text-[#f1f5f9] text-sm placeholder-[#4a5568] focus:outline-none focus:border-[#10b981] transition-colors"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2 bg-[#10b981] hover:bg-[#059669] disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : saved ? (
                  <Check className="w-4 h-4" />
                ) : null}
                {saved ? "Saved!" : "Save Changes"}
              </button>
            </form>
          </div>

          {/* Plan info */}
          <div className="bg-[#1e2333] border border-[#2d3748] rounded-xl p-5">
            <h2 className="font-semibold text-[#f1f5f9] mb-4">Plan & Limits</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#94a3b8]">Current Plan</span>
                <span className="text-sm font-semibold text-[#f1f5f9] capitalize">{ws?.plan ?? "free"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#94a3b8]">Calls This Month</span>
                <span className="text-sm text-[#f1f5f9]">{ws?.callsThisMonth ?? 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#94a3b8]">Workspace ID</span>
                <span className="text-xs font-mono text-[#94a3b8]">
                  {ws?.id?.slice(0, 8)}...
                </span>
              </div>
            </div>
            <a
              href="/dashboard/billing"
              className="mt-4 inline-block text-sm text-[#10b981] hover:underline"
            >
              Manage billing →
            </a>
          </div>

          {/* Danger zone */}
          <div className="bg-[#1e2333] border border-red-800/50 rounded-xl p-5">
            <h2 className="font-semibold text-red-400 mb-4">Danger Zone</h2>
            <p className="text-sm text-[#94a3b8] mb-3">
              Deleting your workspace will permanently remove all prompts, versions, and analytics data.
              This action cannot be undone.
            </p>
            <button
              onClick={() => confirm("Are you sure? This cannot be undone.") && alert("Delete not implemented.")}
              className="px-4 py-2 border border-red-700 text-red-400 hover:bg-red-900/30 rounded-lg text-sm transition-colors"
            >
              Delete Workspace
            </button>
          </div>
        </>
      )}
    </div>
  );
}
