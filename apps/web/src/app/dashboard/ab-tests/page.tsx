"use client";

import { useState } from "react";
import { X, ChevronRight, ChevronLeft, Trophy, Square } from "lucide-react";

interface ABTest {
  id: string;
  name: string;
  slug: string;
  status: "running" | "paused" | "completed";
  convRateA: number;
  convRateB: number;
  totalCalls: number;
  versionA: string;
  versionB: string;
  splitPercent: number;
  confidence: number | null;
}

const MOCK_TESTS: ABTest[] = [
  { id: "1", name: "welcome-email A/B", slug: "welcome-email", status: "running", convRateA: 34.2, convRateB: 41.7, totalCalls: 1240, versionA: "v1", versionB: "v2", splitPercent: 50, confidence: 94 },
  { id: "2", name: "support-reply tone test", slug: "support-reply", status: "running", convRateA: 28.1, convRateB: 27.9, totalCalls: 340, versionA: "v2", versionB: "v3", splitPercent: 60, confidence: 12 },
  { id: "3", name: "onboarding-tip formal vs casual", slug: "onboarding-tip", status: "completed", convRateA: 52.3, convRateB: 48.1, totalCalls: 5600, versionA: "v1", versionB: "v2", splitPercent: 50, confidence: 99 },
  { id: "4", name: "summarize-article length test", slug: "summarize-article", status: "paused", convRateA: 61.0, convRateB: 63.4, totalCalls: 820, versionA: "v1", versionB: "v2", splitPercent: 50, confidence: 67 },
];

const SLUG_OPTIONS = ["welcome-email", "support-reply", "onboarding-tip", "summarize-article", "changelog-summary"];

const STATUS_STYLE: Record<string, { bg: string; text: string; label: string }> = {
  running: { bg: "rgba(34,197,94,0.12)", text: "#22c55e", label: "Running" },
  paused: { bg: "rgba(234,179,8,0.12)", text: "#eab308", label: "Paused" },
  completed: { bg: "rgba(99,102,241,0.12)", text: "#818cf8", label: "Completed" },
};

function ConfidenceBadge({ confidence }: { confidence: number | null }) {
  if (confidence === null) return null;
  const significant = confidence >= 95;
  return (
    <span
      className="text-xs px-2.5 py-1 rounded-full font-medium"
      style={
        significant
          ? { backgroundColor: "rgba(34,197,94,0.12)", color: "#22c55e" }
          : { backgroundColor: "rgba(100,116,139,0.12)", color: "#64748b" }
      }
    >
      {significant ? `${confidence}% confident` : "Not significant"}
    </span>
  );
}

function ConvBar({ label, rate, isWinner }: { label: string; rate: number; isWinner: boolean }) {
  return (
    <div className="flex-1">
      <div className="flex justify-between text-xs mb-1.5">
        <span style={{ color: isWinner ? "#f1f5f9" : "#94a3b8" }}>{label}</span>
        <span style={{ color: isWinner ? "#6366f1" : "#64748b" }}>{rate.toFixed(1)}%</span>
      </div>
      <div className="h-3 rounded-full overflow-hidden" style={{ backgroundColor: "#0f0f1a" }}>
        <div
          className="h-full rounded-full"
          style={{
            width: `${Math.min(100, rate)}%`,
            backgroundColor: isWinner ? "#6366f1" : "#2d2d4e",
          }}
        />
      </div>
    </div>
  );
}

export default function ABTestsPage() {
  const [wizardOpen, setWizardOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [selectedTest, setSelectedTest] = useState<ABTest | null>(null);

  // Wizard state
  const [wizSlug, setWizSlug] = useState(SLUG_OPTIONS[0]);
  const [wizVersionA, setWizVersionA] = useState("v1");
  const [wizVersionB, setWizVersionB] = useState("v2");
  const [wizSplit, setWizSplit] = useState(50);

  const openWizard = () => {
    setStep(1);
    setWizSlug(SLUG_OPTIONS[0]);
    setWizVersionA("v1");
    setWizVersionB("v2");
    setWizSplit(50);
    setWizardOpen(true);
  };

  return (
    <div className="max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "#f1f5f9" }}>A/B Tests</h1>
          <p className="text-sm mt-1" style={{ color: "#64748b" }}>
            {MOCK_TESTS.filter((t) => t.status === "running").length} tests running
          </p>
        </div>
        <button
          onClick={openWizard}
          className="px-4 py-2 rounded-lg text-sm font-medium text-white"
          style={{ backgroundColor: "#6366f1" }}
        >
          + New A/B Test
        </button>
      </div>

      {/* Results table */}
      <div
        className="rounded-xl overflow-hidden"
        style={{ backgroundColor: "#1a1a2e", border: "1px solid #2d2d4e" }}
      >
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderBottom: "1px solid #2d2d4e" }}>
              {["Test Name", "Status", "Conv Rate A", "Conv Rate B", "Total Calls", ""].map((h) => (
                <th
                  key={h}
                  className="text-left px-5 py-3.5 text-xs font-medium uppercase tracking-wider"
                  style={{ color: "#64748b" }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y" style={{ borderColor: "#2d2d4e" }}>
            {MOCK_TESTS.map((test) => {
              const style = STATUS_STYLE[test.status];
              return (
                <tr
                  key={test.id}
                  className="hover:bg-white/[0.02] transition-colors cursor-pointer"
                  onClick={() => setSelectedTest(test)}
                >
                  <td className="px-5 py-3.5">
                    <div className="font-medium" style={{ color: "#f1f5f9" }}>{test.name}</div>
                    <div className="text-xs font-mono mt-0.5" style={{ color: "#64748b" }}>{test.slug}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className="text-xs px-2.5 py-1 rounded-full font-medium"
                      style={{ backgroundColor: style.bg, color: style.text }}
                    >
                      {style.label}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-medium" style={{ color: "#94a3b8" }}>
                    {test.convRateA.toFixed(1)}%
                  </td>
                  <td className="px-5 py-3.5 font-medium" style={{ color: "#94a3b8" }}>
                    {test.convRateB.toFixed(1)}%
                  </td>
                  <td className="px-5 py-3.5" style={{ color: "#64748b" }}>
                    {test.totalCalls.toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5">
                    <ChevronRight size={16} style={{ color: "#64748b" }} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Detail panel */}
      {selectedTest && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="flex-1"
            style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
            onClick={() => setSelectedTest(null)}
          />
          <div
            className="w-full max-w-md flex flex-col"
            style={{ backgroundColor: "#1a1a2e", borderLeft: "1px solid #2d2d4e" }}
          >
            <div
              className="px-6 py-4 border-b flex items-center justify-between"
              style={{ borderColor: "#2d2d4e" }}
            >
              <div>
                <h2 className="font-semibold" style={{ color: "#f1f5f9" }}>
                  {selectedTest.name}
                </h2>
                <span
                  className="text-xs px-2 py-0.5 rounded-full mt-1 inline-block"
                  style={{
                    backgroundColor: STATUS_STYLE[selectedTest.status].bg,
                    color: STATUS_STYLE[selectedTest.status].text,
                  }}
                >
                  {STATUS_STYLE[selectedTest.status].label}
                </span>
              </div>
              <button onClick={() => setSelectedTest(null)} style={{ color: "#64748b" }}>
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Conversion comparison */}
              <div>
                <div className="text-xs font-medium uppercase tracking-wider mb-4" style={{ color: "#64748b" }}>
                  Conversion Rate
                </div>
                <div className="space-y-3">
                  <ConvBar
                    label={`Version A (${selectedTest.versionA})`}
                    rate={selectedTest.convRateA}
                    isWinner={selectedTest.convRateA > selectedTest.convRateB}
                  />
                  <ConvBar
                    label={`Version B (${selectedTest.versionB})`}
                    rate={selectedTest.convRateB}
                    isWinner={selectedTest.convRateB > selectedTest.convRateA}
                  />
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div
                  className="p-3 rounded-lg"
                  style={{ backgroundColor: "#0f0f1a", border: "1px solid #2d2d4e" }}
                >
                  <div className="text-xs mb-1" style={{ color: "#64748b" }}>Total Calls</div>
                  <div className="font-bold" style={{ color: "#f1f5f9" }}>
                    {selectedTest.totalCalls.toLocaleString()}
                  </div>
                </div>
                <div
                  className="p-3 rounded-lg"
                  style={{ backgroundColor: "#0f0f1a", border: "1px solid #2d2d4e" }}
                >
                  <div className="text-xs mb-1" style={{ color: "#64748b" }}>Traffic Split</div>
                  <div className="font-bold" style={{ color: "#f1f5f9" }}>
                    {selectedTest.splitPercent}/{100 - selectedTest.splitPercent}
                  </div>
                </div>
              </div>

              {/* Confidence */}
              <div
                className="p-4 rounded-xl flex items-center justify-between"
                style={{ backgroundColor: "#0f0f1a", border: "1px solid #2d2d4e" }}
              >
                <span className="text-sm" style={{ color: "#94a3b8" }}>Statistical confidence</span>
                <ConfidenceBadge confidence={selectedTest.confidence} />
              </div>
            </div>

            {/* Actions */}
            <div className="p-4 border-t space-y-2" style={{ borderColor: "#2d2d4e" }}>
              {selectedTest.status !== "completed" && (
                <button
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-white"
                  style={{ backgroundColor: "#6366f1" }}
                >
                  <Trophy size={15} />
                  Declare Winner
                </button>
              )}
              {selectedTest.status === "running" && (
                <button
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium"
                  style={{ border: "1px solid #ef4444", color: "#ef4444" }}
                >
                  <Square size={15} />
                  Stop Test
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Creation Wizard */}
      {wizardOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0"
            style={{ backgroundColor: "rgba(0,0,0,0.7)" }}
            onClick={() => setWizardOpen(false)}
          />
          <div
            className="relative w-full max-w-lg rounded-2xl overflow-hidden"
            style={{ backgroundColor: "#1a1a2e", border: "1px solid #2d2d4e" }}
          >
            {/* Step indicator */}
            <div
              className="px-6 pt-6 pb-4 border-b"
              style={{ borderColor: "#2d2d4e" }}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold" style={{ color: "#f1f5f9" }}>
                  New A/B Test
                </h2>
                <button onClick={() => setWizardOpen(false)} style={{ color: "#64748b" }}>
                  <X size={20} />
                </button>
              </div>
              <div className="flex items-center gap-2">
                {[1, 2, 3].map((s) => (
                  <div key={s} className="flex items-center gap-2">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                      style={{
                        backgroundColor: step >= s ? "#6366f1" : "#2d2d4e",
                        color: step >= s ? "white" : "#64748b",
                      }}
                    >
                      {s}
                    </div>
                    {s < 3 && (
                      <div
                        className="h-0.5 w-8"
                        style={{ backgroundColor: step > s ? "#6366f1" : "#2d2d4e" }}
                      />
                    )}
                  </div>
                ))}
                <span className="ml-2 text-xs" style={{ color: "#64748b" }}>
                  {step === 1 ? "Select prompt" : step === 2 ? "Configure" : "Review"}
                </span>
              </div>
            </div>

            <div className="p-6">
              {/* Step 1: Select prompt */}
              {step === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: "#94a3b8" }}>
                      Select a prompt slug
                    </label>
                    <select
                      value={wizSlug}
                      onChange={(e) => setWizSlug(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg text-sm"
                      style={{
                        backgroundColor: "#0f0f1a",
                        border: "1px solid #2d2d4e",
                        color: "#f1f5f9",
                        outline: "none",
                      }}
                    >
                      {SLUG_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Step 2: Configure */}
              {step === 2 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: "#94a3b8" }}>
                        Version A
                      </label>
                      <select
                        value={wizVersionA}
                        onChange={(e) => setWizVersionA(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg text-sm"
                        style={{ backgroundColor: "#0f0f1a", border: "1px solid #2d2d4e", color: "#f1f5f9", outline: "none" }}
                      >
                        {["v1", "v2", "v3"].map((v) => <option key={v} value={v}>{v}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: "#94a3b8" }}>
                        Version B
                      </label>
                      <select
                        value={wizVersionB}
                        onChange={(e) => setWizVersionB(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg text-sm"
                        style={{ backgroundColor: "#0f0f1a", border: "1px solid #2d2d4e", color: "#f1f5f9", outline: "none" }}
                      >
                        {["v1", "v2", "v3"].map((v) => <option key={v} value={v}>{v}</option>)}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: "#94a3b8" }}>
                      Traffic split: A {wizSplit}% / B {100 - wizSplit}%
                    </label>
                    <input
                      type="range"
                      min={10}
                      max={90}
                      value={wizSplit}
                      onChange={(e) => setWizSplit(Number(e.target.value))}
                      className="w-full accent-indigo-500"
                    />
                    <div className="flex justify-between text-xs mt-1" style={{ color: "#64748b" }}>
                      <span>10%</span>
                      <span>50/50</span>
                      <span>90%</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Review */}
              {step === 3 && (
                <div
                  className="p-4 rounded-xl space-y-3"
                  style={{ backgroundColor: "#0f0f1a", border: "1px solid #2d2d4e" }}
                >
                  {[
                    ["Prompt", wizSlug],
                    ["Version A", wizVersionA],
                    ["Version B", wizVersionB],
                    ["Traffic split", `${wizSplit}% A / ${100 - wizSplit}% B`],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between text-sm">
                      <span style={{ color: "#64748b" }}>{label}</span>
                      <span className="font-medium" style={{ color: "#f1f5f9" }}>{value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div
              className="px-6 pb-6 flex justify-between"
            >
              <button
                onClick={() => step > 1 ? setStep(s => s - 1) : setWizardOpen(false)}
                className="flex items-center gap-1 px-4 py-2 rounded-lg text-sm"
                style={{ border: "1px solid #2d2d4e", color: "#94a3b8" }}
              >
                <ChevronLeft size={15} />
                {step === 1 ? "Cancel" : "Back"}
              </button>
              <button
                onClick={() => {
                  if (step < 3) setStep(s => s + 1);
                  else setWizardOpen(false);
                }}
                className="flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium text-white"
                style={{ backgroundColor: "#6366f1" }}
              >
                {step === 3 ? "Create Test" : "Next"}
                {step < 3 && <ChevronRight size={15} />}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
