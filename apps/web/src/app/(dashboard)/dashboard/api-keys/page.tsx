"use client";

import { useState, useEffect } from "react";
import { Key, Eye, EyeOff, Copy, Check, RefreshCw, AlertTriangle, Loader2 } from "lucide-react";

interface WorkspaceData {
  id: string;
  name: string;
  plan: string;
  callsThisMonth: number;
  apiKeyDisplay: string;
  apiKeyPlain?: string;
}

const CODE_EXAMPLES = {
  js: `import { promptkit } from "@promptkit/sdk"

const pk = promptkit("YOUR_API_KEY")

// Run a prompt
const result = await pk.run("summarize-article", {
  content: article,
  tone: "professional",
})

console.log(result.text)`,
  python: `from promptkit import PromptKit

pk = PromptKit("YOUR_API_KEY")

# Run a prompt
result = pk.run("summarize-article", {
    "content": article,
    "tone": "professional"
})

print(result.text)`,
  curl: `curl -X POST https://promptkit.threestack.io/api/v1/run \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "slug": "summarize-article",
    "variables": {
      "content": "...",
      "tone": "professional"
    }
  }'`,
};

type Lang = keyof typeof CODE_EXAMPLES;

export default function APIKeysPage() {
  const [ws, setWs] = useState<WorkspaceData | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeLang, setActiveLang] = useState<Lang>("js");
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/workspace")
      .then((r) => r.json())
      .then((d) => setWs(d))
      .finally(() => setLoading(false));
  }, []);

  async function copyKey() {
    const key = ws?.apiKeyPlain ?? ws?.apiKeyDisplay ?? "";
    await navigator.clipboard.writeText(key);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const displayKey = revealed
    ? ws?.apiKeyPlain ?? ws?.apiKeyDisplay ?? "sk_live_••••••••••••"
    : ws?.apiKeyDisplay ?? "sk_...????";

  const maskedKey = ws?.apiKeyDisplay
    ? `sk_live_${"•".repeat(16)}${ws.apiKeyDisplay.slice(-4)}`
    : "sk_live_••••••••••••????";

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-xl font-bold text-[#f1f5f9]">API Keys</h1>
        <p className="text-sm text-[#94a3b8] mt-0.5">
          Use your API key to authenticate requests from your application.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-[#94a3b8]" />
        </div>
      ) : (
        <>
          {/* Key Display */}
          <div className="bg-[#1e2333] border border-[#2d3748] rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <Key className="w-4 h-4 text-[#10b981]" />
              <h2 className="font-semibold text-[#f1f5f9]">Secret Key</h2>
            </div>

            <div className="flex items-center gap-3 bg-[#0d1117] border border-[#2d3748] rounded-lg px-4 py-3">
              <code className="flex-1 text-sm font-mono text-[#f1f5f9] break-all">
                {revealed ? displayKey : maskedKey}
              </code>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setRevealed(!revealed)}
                  className="text-[#94a3b8] hover:text-[#f1f5f9] transition-colors"
                  title={revealed ? "Hide" : "Reveal"}
                >
                  {revealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                <button
                  onClick={copyKey}
                  className="text-[#94a3b8] hover:text-[#10b981] transition-colors"
                  title="Copy"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-[#10b981]" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#94a3b8]">
              <AlertTriangle className="w-3.5 h-3.5 text-[#fbbf24]" />
              Keep your key secret. Do not expose it in client-side code or public repositories.
            </div>

            {!confirming ? (
              <button
                onClick={() => setConfirming(true)}
                className="flex items-center gap-2 px-4 py-2 bg-[#2d3748] hover:bg-[#374151] text-[#94a3b8] hover:text-[#f1f5f9] rounded-lg text-sm transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                Regenerate Key
              </button>
            ) : (
              <div className="bg-red-900/20 border border-red-700/50 rounded-lg p-4 space-y-3">
                <p className="text-sm text-red-400 font-medium">
                  ⚠️ This will invalidate your current key immediately. All existing integrations will break.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      alert("Key regeneration requires a backend endpoint (not yet implemented).");
                      setConfirming(false);
                    }}
                    className="px-4 py-2 bg-red-700 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    Yes, Regenerate
                  </button>
                  <button
                    onClick={() => setConfirming(false)}
                    className="px-4 py-2 bg-[#2d3748] hover:bg-[#374151] text-[#f1f5f9] rounded-lg text-sm transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Usage stats */}
          <div className="bg-[#1e2333] border border-[#2d3748] rounded-xl p-5">
            <h2 className="font-semibold text-[#f1f5f9] mb-4">Usage This Month</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-[#94a3b8] mb-1">API Calls</p>
                <p className="text-2xl font-bold text-[#f1f5f9]">
                  {ws?.callsThisMonth ?? 0}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#94a3b8] mb-1">Plan</p>
                <p className="text-2xl font-bold text-[#f1f5f9] capitalize">{ws?.plan ?? "free"}</p>
              </div>
            </div>
          </div>

          {/* Code examples */}
          <div className="bg-[#1e2333] border border-[#2d3748] rounded-xl">
            <div className="flex items-center gap-2 px-5 py-4 border-b border-[#2d3748]">
              <h2 className="font-semibold text-[#f1f5f9]">Quick Start</h2>
            </div>
            <div className="flex gap-0 border-b border-[#2d3748]">
              {(Object.keys(CODE_EXAMPLES) as Lang[]).map((lang) => (
                <button
                  key={lang}
                  onClick={() => setActiveLang(lang)}
                  className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 ${
                    activeLang === lang
                      ? "border-[#10b981] text-[#10b981]"
                      : "border-transparent text-[#94a3b8] hover:text-[#f1f5f9]"
                  }`}
                >
                  {lang === "js" ? "JavaScript" : lang === "python" ? "Python" : "cURL"}
                </button>
              ))}
            </div>
            <pre className="p-5 text-sm font-mono text-[#f1f5f9] overflow-x-auto whitespace-pre">
              {CODE_EXAMPLES[activeLang].replace(
                "YOUR_API_KEY",
                ws?.apiKeyDisplay ?? "sk_...????"
              )}
            </pre>
          </div>
        </>
      )}
    </div>
  );
}
