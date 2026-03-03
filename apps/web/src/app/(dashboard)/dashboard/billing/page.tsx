"use client";

import { useState, useEffect } from "react";
import { CreditCard, Check, Loader2, Zap } from "lucide-react";

interface WorkspaceData {
  id: string;
  name: string;
  plan: string;
  callsThisMonth: number;
  apiKeyDisplay: string;
}

const PLANS = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "/mo",
    prompts: 3,
    calls: 100,
    features: ["3 prompts", "100 API calls/mo", "Version history", "Community support"],
    cta: "Current Plan",
    disabled: true,
    color: "border-[#2d3748]",
    ctaStyle: "bg-[#2d3748] text-[#94a3b8] cursor-default",
    highlight: false,
  },
  {
    id: "indie",
    name: "Indie",
    price: "$9",
    period: "/mo",
    prompts: 20,
    calls: 2000,
    features: ["20 prompts", "2,000 API calls/mo", "A/B testing", "Analytics", "Email support"],
    cta: "Upgrade to Indie",
    disabled: false,
    color: "border-[#10b981]",
    ctaStyle: "bg-[#10b981] hover:bg-[#059669] text-white",
    highlight: true,
  },
  {
    id: "pro",
    name: "Pro",
    price: "$29",
    period: "/mo",
    prompts: Infinity,
    calls: 50000,
    features: [
      "Unlimited prompts",
      "50,000 API calls/mo",
      "A/B testing",
      "Advanced analytics",
      "Priority support",
      "Custom models",
    ],
    cta: "Upgrade to Pro",
    disabled: false,
    color: "border-[#8b5cf6]",
    ctaStyle: "bg-[#8b5cf6] hover:bg-[#7c3aed] text-white",
    highlight: false,
  },
] as const;

const PLAN_LIMITS: Record<string, number> = {
  free: 100,
  indie: 2000,
  pro: 50000,
};

export default function BillingPage() {
  const [ws, setWs] = useState<WorkspaceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/workspace")
      .then((r) => r.json())
      .then(setWs)
      .finally(() => setLoading(false));
  }, []);

  async function handleUpgrade(plan: "indie" | "pro") {
    setUpgrading(plan);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error ?? "Failed to start checkout");
      }
    } catch {
      alert("Failed to start checkout");
    } finally {
      setUpgrading(null);
    }
  }

  const currentPlan = ws?.plan ?? "free";
  const callsUsed = ws?.callsThisMonth ?? 0;
  const callsLimit = PLAN_LIMITS[currentPlan] ?? 100;
  const usagePct = Math.min(100, (callsUsed / callsLimit) * 100);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <CreditCard className="w-5 h-5 text-[#10b981]" />
        <h1 className="text-xl font-bold text-[#f1f5f9]">Billing</h1>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-[#94a3b8]" />
        </div>
      ) : (
        <>
          {/* Usage meter */}
          <div className="bg-[#1e2333] border border-[#2d3748] rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-[#f1f5f9]">Usage This Month</h2>
              <span className="text-sm text-[#94a3b8] capitalize">{currentPlan} plan</span>
            </div>
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-[#94a3b8]">API Calls</span>
              <span className="text-[#f1f5f9] font-medium">
                {callsUsed.toLocaleString()} / {callsLimit.toLocaleString()}
              </span>
            </div>
            <div className="h-3 bg-[#2d3748] rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  usagePct > 80 ? "bg-red-500" : usagePct > 60 ? "bg-[#fbbf24]" : "bg-[#10b981]"
                }`}
                style={{ width: `${usagePct}%` }}
              />
            </div>
            <p className="text-xs text-[#94a3b8] mt-2">{usagePct.toFixed(1)}% used</p>
          </div>

          {/* Plan cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PLANS.map((plan) => {
              const isCurrent = plan.id === currentPlan;
              const isHigher =
                (currentPlan === "free" && (plan.id === "indie" || plan.id === "pro")) ||
                (currentPlan === "indie" && plan.id === "pro");
              return (
                <div
                  key={plan.id}
                  className={`relative bg-[#1e2333] border-2 rounded-xl p-5 flex flex-col ${
                    isCurrent ? "border-[#10b981]" : plan.color
                  } ${plan.highlight && !isCurrent ? "ring-1 ring-[#10b981]/30" : ""}`}
                >
                  {isCurrent && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#10b981] text-white text-xs font-semibold px-3 py-1 rounded-full">
                      Current Plan
                    </span>
                  )}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-[#f1f5f9]">{plan.name}</h3>
                      <div className="flex items-baseline gap-0.5 mt-1">
                        <span className="text-2xl font-bold text-[#f1f5f9]">{plan.price}</span>
                        <span className="text-[#94a3b8] text-sm">{plan.period}</span>
                      </div>
                    </div>
                    <Zap className="w-6 h-6 text-[#10b981]" />
                  </div>
                  <ul className="space-y-2 flex-1 mb-5">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm text-[#94a3b8]">
                        <Check className="w-3.5 h-3.5 text-[#10b981] flex-shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() =>
                      !isCurrent && isHigher && handleUpgrade(plan.id as "indie" | "pro")
                    }
                    disabled={isCurrent || !isHigher || upgrading === plan.id}
                    className={`w-full py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                      isCurrent
                        ? "bg-[#2d3748] text-[#94a3b8] cursor-default"
                        : !isHigher
                        ? "bg-[#2d3748] text-[#94a3b8] cursor-not-allowed opacity-50"
                        : plan.ctaStyle
                    }`}
                  >
                    {upgrading === plan.id && <Loader2 className="w-4 h-4 animate-spin" />}
                    {isCurrent ? "Current Plan" : !isHigher ? "Downgrade not available" : plan.cta}
                  </button>
                </div>
              );
            })}
          </div>

          <p className="text-xs text-[#94a3b8]">
            All plans include a 14-day money-back guarantee. Cancel anytime. Billing is handled securely by Stripe.
          </p>
        </>
      )}
    </div>
  );
}
