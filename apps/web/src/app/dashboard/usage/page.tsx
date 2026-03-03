import type { Metadata } from "next";

export const metadata: Metadata = { title: "Usage" };

export default function UsagePage() {
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-2" style={{ color: "#f1f5f9" }}>Usage</h1>
      <p className="text-sm" style={{ color: "#64748b" }}>
        API call usage and limits for your current billing period.
      </p>
      <div
        className="mt-6 p-6 rounded-xl"
        style={{ backgroundColor: "#1a1a2e", border: "1px solid #2d2d4e" }}
      >
        <p className="text-sm" style={{ color: "#64748b" }}>
          Detailed usage metrics coming soon.
        </p>
      </div>
    </div>
  );
}
