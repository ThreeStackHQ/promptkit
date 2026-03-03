import type { Metadata } from "next";

export const metadata: Metadata = { title: "Dashboard" };

const MOCK_ACTIVITY = [
  { slug: "welcome-email", latency: 312, status: "success", timestamp: "2 min ago" },
  { slug: "summarize-article", latency: 891, status: "success", timestamp: "5 min ago" },
  { slug: "support-reply", latency: 423, status: "error", timestamp: "11 min ago" },
  { slug: "onboarding-tip", latency: 267, status: "success", timestamp: "18 min ago" },
  { slug: "welcome-email", latency: 305, status: "success", timestamp: "25 min ago" },
];

const KPI_CARDS = [
  { label: "Total Prompts", value: "12", icon: "📝", delta: "+2 this week", positive: true },
  { label: "API Calls Today", value: "1,847", icon: "🔌", delta: "+12% vs yesterday", positive: true },
  { label: "Avg Latency", value: "384ms", icon: "⚡", delta: "-18ms vs yesterday", positive: true },
  { label: "Active A/B Tests", value: "3", icon: "⚗️", delta: "1 ending soon", positive: null },
];

export default function DashboardPage() {
  return (
    <div className="space-y-8 max-w-6xl">
      <div>
        <h1 className="text-2xl font-bold mb-1" style={{ color: "#f1f5f9" }}>
          Dashboard
        </h1>
        <p className="text-sm" style={{ color: "#64748b" }}>
          Overview of your PromptKit workspace
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {KPI_CARDS.map((card) => (
          <div
            key={card.label}
            className="p-5 rounded-xl"
            style={{ backgroundColor: "#1a1a2e", border: "1px solid #2d2d4e" }}
          >
            <div className="flex items-start justify-between mb-3">
              <span className="text-sm font-medium" style={{ color: "#64748b" }}>
                {card.label}
              </span>
              <span className="text-xl">{card.icon}</span>
            </div>
            <div className="text-3xl font-bold mb-1" style={{ color: "#f1f5f9" }}>
              {card.value}
            </div>
            <div
              className="text-xs"
              style={{
                color:
                  card.positive === true
                    ? "#22c55e"
                    : card.positive === false
                    ? "#ef4444"
                    : "#64748b",
              }}
            >
              {card.delta}
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div
        className="rounded-xl overflow-hidden"
        style={{ backgroundColor: "#1a1a2e", border: "1px solid #2d2d4e" }}
      >
        <div
          className="px-6 py-4 border-b flex items-center justify-between"
          style={{ borderColor: "#2d2d4e" }}
        >
          <h2 className="font-semibold" style={{ color: "#f1f5f9" }}>
            Recent Activity
          </h2>
          <span className="text-xs" style={{ color: "#64748b" }}>
            Last 5 API calls
          </span>
        </div>
        <div className="divide-y" style={{ borderColor: "#2d2d4e" }}>
          {MOCK_ACTIVITY.map((item, i) => (
            <div
              key={i}
              className="px-6 py-3.5 flex items-center justify-between"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="text-xs font-mono px-2 py-1 rounded"
                  style={{ backgroundColor: "#0f0f1a", color: "#a5b4fc" }}
                >
                  {item.slug}
                </span>
                <span className="text-sm" style={{ color: "#64748b" }}>
                  {item.latency}ms
                </span>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <span
                  className="text-xs px-2 py-0.5 rounded-full font-medium"
                  style={
                    item.status === "success"
                      ? { backgroundColor: "rgba(34,197,94,0.12)", color: "#22c55e" }
                      : { backgroundColor: "rgba(239,68,68,0.12)", color: "#ef4444" }
                  }
                >
                  {item.status}
                </span>
                <span className="text-xs" style={{ color: "#64748b" }}>
                  {item.timestamp}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
