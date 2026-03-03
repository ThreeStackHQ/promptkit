"use client";

import { useState, useCallback } from "react";
import { Copy, Check, RefreshCw, Edit3, Save } from "lucide-react";
import { useSession } from "next-auth/react";

type ToastType = "success" | "error";

function Toast({ message, type }: { message: string; type: ToastType }) {
  return (
    <div
      className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl text-sm font-medium shadow-lg"
      style={{
        backgroundColor: type === "success" ? "rgba(34,197,94,0.15)" : "rgba(239,68,68,0.15)",
        border: `1px solid ${type === "success" ? "#22c55e" : "#ef4444"}`,
        color: type === "success" ? "#22c55e" : "#ef4444",
      }}
    >
      {message}
    </div>
  );
}

const PLAN_STYLE: Record<string, { bg: string; text: string }> = {
  free: { bg: "rgba(100,116,139,0.12)", text: "#94a3b8" },
  indie: { bg: "rgba(99,102,241,0.12)", text: "#818cf8" },
  pro: { bg: "rgba(251,191,36,0.12)", text: "#fbbf24" },
};

export default function SettingsPage() {
  const { data: session } = useSession();

  const [copied, setCopied] = useState(false);
  const [confirmRegen, setConfirmRegen] = useState(false);
  const [regenLoading, setRegenLoading] = useState(false);

  const [workspaceName, setWorkspaceName] = useState(
    session?.user?.name ?? "My Workspace"
  );
  const [editingName, setEditingName] = useState(false);
  const [nameSaving, setNameSaving] = useState(false);

  const [billingLoading, setBillingLoading] = useState(false);

  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  const showToast = (message: string, type: ToastType) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const apiKeyDisplay = session?.user?.apiKeyDisplay ?? "sk_...xxxx";
  const plan = (session?.user?.plan ?? "free") as string;
  const planStyle = PLAN_STYLE[plan] ?? PLAN_STYLE.free;

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(apiKeyDisplay);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast("Failed to copy", "error");
    }
  }, [apiKeyDisplay]);

  const handleRegenerate = async () => {
    setRegenLoading(true);
    try {
      await fetch("/api/auth/workspace", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ regenerateKey: true }),
      });
      showToast("API key regenerated. Please refresh to see your new key.", "success");
      setConfirmRegen(false);
    } catch {
      showToast("Failed to regenerate key", "error");
    } finally {
      setRegenLoading(false);
    }
  };

  const handleSaveName = async () => {
    setNameSaving(true);
    try {
      await fetch("/api/auth/workspace", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: workspaceName }),
      });
      showToast("Workspace name updated", "success");
      setEditingName(false);
    } catch {
      showToast("Failed to update name", "error");
    } finally {
      setNameSaving(false);
    }
  };

  const handleManageBilling = async () => {
    setBillingLoading(true);
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      const data = await res.json();
      if (data?.url) {
        window.location.href = data.url;
      } else {
        showToast("Could not open billing portal", "error");
      }
    } catch {
      showToast("Billing portal unavailable", "error");
    } finally {
      setBillingLoading(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: "#f1f5f9" }}>Settings</h1>
        <p className="text-sm mt-1" style={{ color: "#64748b" }}>
          Manage your workspace and API access
        </p>
      </div>

      {/* API Key */}
      <div
        className="p-6 rounded-xl"
        style={{ backgroundColor: "#1a1a2e", border: "1px solid #2d2d4e" }}
      >
        <h2 className="font-semibold mb-1" style={{ color: "#f1f5f9" }}>API Key</h2>
        <p className="text-sm mb-4" style={{ color: "#64748b" }}>
          Use this key to authenticate requests to the PromptKit API.
        </p>

        {/* Key display */}
        <div
          className="flex items-center gap-3 px-4 py-3 rounded-lg mb-4"
          style={{ backgroundColor: "#0f0f1a", border: "1px solid #2d2d4e" }}
        >
          <code className="flex-1 text-sm font-mono" style={{ color: "#a5b4fc" }}>
            {apiKeyDisplay}
          </code>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors"
            style={{ backgroundColor: "#2d2d4e", color: "#94a3b8" }}
          >
            {copied ? <Check size={13} className="text-green-400" /> : <Copy size={13} />}
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>

        {/* Regenerate */}
        {!confirmRegen ? (
          <button
            onClick={() => setConfirmRegen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm"
            style={{ border: "1px solid #2d2d4e", color: "#94a3b8" }}
          >
            <RefreshCw size={15} />
            Regenerate Key
          </button>
        ) : (
          <div
            className="p-4 rounded-xl"
            style={{ backgroundColor: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.3)" }}
          >
            <p className="text-sm mb-3" style={{ color: "#fca5a5" }}>
              ⚠️ This will invalidate your current key. All existing integrations will break.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleRegenerate}
                disabled={regenLoading}
                className="px-4 py-2 rounded-lg text-sm font-medium text-white disabled:opacity-50"
                style={{ backgroundColor: "#ef4444" }}
              >
                {regenLoading ? "Regenerating..." : "Yes, regenerate"}
              </button>
              <button
                onClick={() => setConfirmRegen(false)}
                className="px-4 py-2 rounded-lg text-sm"
                style={{ border: "1px solid #2d2d4e", color: "#94a3b8" }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Workspace name */}
      <div
        className="p-6 rounded-xl"
        style={{ backgroundColor: "#1a1a2e", border: "1px solid #2d2d4e" }}
      >
        <h2 className="font-semibold mb-1" style={{ color: "#f1f5f9" }}>Workspace Name</h2>
        <p className="text-sm mb-4" style={{ color: "#64748b" }}>
          This name appears in the dashboard header.
        </p>

        {editingName ? (
          <div className="flex gap-3">
            <input
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg text-sm"
              style={{
                backgroundColor: "#0f0f1a",
                border: "1px solid #6366f1",
                color: "#f1f5f9",
                outline: "none",
              }}
            />
            <button
              onClick={handleSaveName}
              disabled={nameSaving}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white disabled:opacity-50"
              style={{ backgroundColor: "#6366f1" }}
            >
              <Save size={14} />
              {nameSaving ? "Saving..." : "Save"}
            </button>
            <button
              onClick={() => setEditingName(false)}
              className="px-3 py-2 rounded-lg text-sm"
              style={{ border: "1px solid #2d2d4e", color: "#94a3b8" }}
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium" style={{ color: "#f1f5f9" }}>
              {workspaceName}
            </span>
            <button
              onClick={() => setEditingName(true)}
              className="p-1.5 rounded-lg"
              style={{ color: "#64748b" }}
            >
              <Edit3 size={15} />
            </button>
          </div>
        )}
      </div>

      {/* Billing */}
      <div
        className="p-6 rounded-xl"
        style={{ backgroundColor: "#1a1a2e", border: "1px solid #2d2d4e" }}
      >
        <h2 className="font-semibold mb-1" style={{ color: "#f1f5f9" }}>Billing</h2>
        <p className="text-sm mb-4" style={{ color: "#64748b" }}>
          Manage your subscription and payment details.
        </p>

        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs mb-1" style={{ color: "#64748b" }}>Current plan</div>
            <div className="flex items-center gap-2">
              <span
                className="text-sm px-3 py-1 rounded-full font-medium capitalize"
                style={{ backgroundColor: planStyle.bg, color: planStyle.text }}
              >
                {plan}
              </span>
              {plan === "free" && (
                <span className="text-xs" style={{ color: "#64748b" }}>
                  · 100 calls/mo included
                </span>
              )}
            </div>
          </div>
          <button
            onClick={handleManageBilling}
            disabled={billingLoading}
            className="px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
            style={{ backgroundColor: "#6366f1", color: "white" }}
          >
            {billingLoading ? "Opening..." : "Manage Billing →"}
          </button>
        </div>

        {plan === "free" && (
          <div
            className="mt-4 p-3 rounded-lg text-sm"
            style={{ backgroundColor: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)", color: "#818cf8" }}
          >
            Upgrade to Indie ($9/mo) for 20 prompts, 2k calls/mo, and A/B testing.
          </div>
        )}
      </div>

      {toast && <Toast message={toast.message} type={toast.type} />}
    </div>
  );
}
