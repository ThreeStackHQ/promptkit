import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "PromptKit — Stop Hardcoding AI Prompts",
  description:
    "Version, A/B test, and monitor your prompts without redeploying. The Langfuse alternative at $9/mo.",
};

const CheckIcon = () => (
  <svg className="w-4 h-4 text-green-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
  </svg>
);

const XIcon = () => (
  <svg className="w-4 h-4 text-slate-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

export default function LandingPage() {
  return (
    <div style={{ backgroundColor: "#0f0f1a", color: "#f1f5f9", minHeight: "100vh" }}>
      {/* Sticky Nav */}
      <nav
        className="sticky top-0 z-50 border-b"
        style={{ backgroundColor: "#0f0f1a", borderColor: "#2d2d4e" }}
      >
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold text-white"
              style={{ backgroundColor: "#6366f1" }}
            >
              P
            </div>
            <span className="font-bold text-lg" style={{ color: "#6366f1" }}>
              PromptKit
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="text-sm px-4 py-2 rounded-lg transition-colors"
              style={{ color: "#94a3b8" }}
            >
              Sign In
            </Link>
            <Link
              href="/dashboard"
              className="text-sm px-4 py-2 rounded-lg font-medium text-white transition-colors"
              style={{ backgroundColor: "#6366f1" }}
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-24 pb-20 text-center">
        <div
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium mb-6"
          style={{ backgroundColor: "#1a1a2e", color: "#6366f1", border: "1px solid #2d2d4e" }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          Now in public beta · Free to start
        </div>
        <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
          Stop hardcoding{" "}
          <span style={{ color: "#6366f1" }}>AI prompts</span>
        </h1>
        <p className="text-xl mb-10 max-w-2xl mx-auto" style={{ color: "#94a3b8" }}>
          Version, A/B test, and monitor your prompts without redeploying.
          Ship better AI features, faster.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
          <Link
            href="/dashboard"
            className="px-8 py-3.5 rounded-xl font-semibold text-white transition-all text-lg"
            style={{ backgroundColor: "#6366f1" }}
          >
            Start for free →
          </Link>
          <a
            href="#docs"
            className="px-8 py-3.5 rounded-xl font-semibold transition-all text-lg"
            style={{ border: "1px solid #2d2d4e", color: "#94a3b8" }}
          >
            View docs
          </a>
        </div>

        {/* Code snippet */}
        <div
          className="max-w-2xl mx-auto rounded-2xl p-6 text-left relative overflow-hidden"
          style={{ backgroundColor: "#1a1a2e", border: "1px solid #2d2d4e" }}
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-3 h-3 rounded-full bg-red-500 opacity-70" />
            <div className="w-3 h-3 rounded-full bg-yellow-500 opacity-70" />
            <div className="w-3 h-3 rounded-full bg-green-500 opacity-70" />
            <span className="ml-2 text-xs" style={{ color: "#64748b" }}>
              index.ts
            </span>
          </div>
          <pre
            className="text-sm font-mono overflow-x-auto"
            style={{ color: "#e2e8f0" }}
          >
            <code>
              <span style={{ color: "#64748b" }}>{"// Before: hardcoded prompt in source"}</span>
              {"\n"}
              <span style={{ color: "#f87171" }}>
                {`const prompt = "Dear {{name}}, welcome..."`}
              </span>
              {"\n\n"}
              <span style={{ color: "#64748b" }}>
                {"// After: managed, versioned, testable"}
              </span>
              {"\n"}
              <span style={{ color: "#a78bfa" }}>const</span>
              <span style={{ color: "#e2e8f0" }}>{" result = "}</span>
              <span style={{ color: "#60a5fa" }}>await</span>
              <span style={{ color: "#e2e8f0" }}>{" promptkit."}</span>
              <span style={{ color: "#34d399" }}>run</span>
              <span style={{ color: "#e2e8f0" }}>{"("}</span>
              <span style={{ color: "#fbbf24" }}>{`'welcome-email'`}</span>
              <span style={{ color: "#e2e8f0" }}>{", { name: "}</span>
              <span style={{ color: "#fbbf24" }}>{`'Alice'`}</span>
              <span style={{ color: "#e2e8f0" }}>{" })"}</span>
            </code>
          </pre>
        </div>
      </section>

      {/* Stats bar */}
      <div
        className="border-y py-8"
        style={{ borderColor: "#2d2d4e", backgroundColor: "#1a1a2e" }}
      >
        <div className="max-w-6xl mx-auto px-6 flex flex-wrap justify-center gap-12">
          {[
            { value: "500+", label: "Developers" },
            { value: "1M+", label: "API calls/day" },
            { value: "99.9%", label: "Uptime SLA" },
            { value: "<50ms", label: "Avg overhead" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-2xl font-bold" style={{ color: "#6366f1" }}>
                {stat.value}
              </div>
              <div className="text-sm" style={{ color: "#64748b" }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <h2 className="text-3xl font-bold text-center mb-4">
          Everything you need to manage prompts
        </h2>
        <p className="text-center mb-16" style={{ color: "#64748b" }}>
          Built specifically for indie hackers and small SaaS teams
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: "🌿",
              title: "Version Control",
              desc: "Track every change to your prompts. Roll back instantly if something breaks.",
            },
            {
              icon: "⚗️",
              title: "A/B Testing",
              desc: "Test prompt variants against each other. Let data decide which performs better.",
            },
            {
              icon: "📊",
              title: "Analytics Dashboard",
              desc: "Monitor latency, token costs, and error rates in real time.",
            },
            {
              icon: "🤖",
              title: "Multi-Model Support",
              desc: "Works with GPT-4o, Claude, Gemini, and more. Switch models without touching code.",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="p-6 rounded-xl"
              style={{ backgroundColor: "#1a1a2e", border: "1px solid #2d2d4e" }}
            >
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
              <p className="text-sm" style={{ color: "#64748b" }}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section
        className="py-24 border-t"
        style={{ borderColor: "#2d2d4e" }}
        id="pricing"
      >
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-4">
            Simple, transparent pricing
          </h2>
          <p className="text-center mb-16" style={{ color: "#64748b" }}>
            Start free, upgrade when you need more
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              {
                name: "Free",
                price: "$0",
                period: "forever",
                features: [
                  "3 prompts",
                  "100 API calls/mo",
                  "Basic analytics",
                  "Community support",
                ],
                cta: "Start free",
                highlight: false,
              },
              {
                name: "Indie",
                price: "$9",
                period: "per month",
                features: [
                  "20 prompts",
                  "2,000 API calls/mo",
                  "A/B testing",
                  "Email support",
                ],
                cta: "Start with Indie",
                highlight: true,
              },
              {
                name: "Pro",
                price: "$29",
                period: "per month",
                features: [
                  "Unlimited prompts",
                  "Unlimited API calls",
                  "Priority support",
                  "SLA guarantee",
                ],
                cta: "Go Pro",
                highlight: false,
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className="p-6 rounded-xl relative"
                style={{
                  backgroundColor: plan.highlight ? "#1a1a2e" : "#1a1a2e",
                  border: plan.highlight
                    ? "2px solid #6366f1"
                    : "1px solid #2d2d4e",
                }}
              >
                {plan.highlight && (
                  <div
                    className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-xs font-medium text-white"
                    style={{ backgroundColor: "#6366f1" }}
                  >
                    Most popular
                  </div>
                )}
                <div className="mb-4">
                  <div className="text-sm font-medium mb-1" style={{ color: "#64748b" }}>
                    {plan.name}
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className="text-sm" style={{ color: "#64748b" }}>
                      /{plan.period}
                    </span>
                  </div>
                </div>
                <ul className="space-y-2 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <CheckIcon />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/dashboard"
                  className="block text-center px-4 py-2.5 rounded-lg font-medium text-sm transition-colors"
                  style={
                    plan.highlight
                      ? { backgroundColor: "#6366f1", color: "white" }
                      : { border: "1px solid #2d2d4e", color: "#94a3b8" }
                  }
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison table */}
      <section
        className="py-24 border-t"
        style={{ borderColor: "#2d2d4e" }}
      >
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-4">
            How we compare
          </h2>
          <p className="text-center mb-12" style={{ color: "#64748b" }}>
            Purpose-built for small teams, not enterprise
          </p>
          <div
            className="rounded-xl overflow-hidden"
            style={{ border: "1px solid #2d2d4e" }}
          >
            <table className="w-full text-sm">
              <thead>
                <tr style={{ backgroundColor: "#1a1a2e" }}>
                  <th className="text-left px-6 py-4 font-medium" style={{ color: "#64748b" }}>
                    Feature
                  </th>
                  <th className="px-6 py-4 font-semibold text-center" style={{ color: "#6366f1" }}>
                    PromptKit
                  </th>
                  <th className="px-6 py-4 font-medium text-center" style={{ color: "#94a3b8" }}>
                    Langfuse
                  </th>
                  <th className="px-6 py-4 font-medium text-center" style={{ color: "#94a3b8" }}>
                    PromptLayer
                  </th>
                </tr>
              </thead>
              <tbody>
                {[
                  { feature: "Prompt versioning", pk: true, lf: true, pl: true },
                  { feature: "A/B testing", pk: true, lf: false, pl: false },
                  { feature: "Analytics dashboard", pk: true, lf: true, pl: true },
                  { feature: "Starting price", pk: "$0", lf: "$0", pl: "$0" },
                  { feature: "Indie tier price", pk: "$9/mo", lf: "Enterprise", pl: "$19/mo" },
                  { feature: "Open source", pk: false, lf: true, pl: false },
                  { feature: "No seat limits", pk: true, lf: false, pl: false },
                ].map((row, i) => (
                  <tr
                    key={row.feature}
                    style={{
                      backgroundColor: i % 2 === 0 ? "#0f0f1a" : "#1a1a2e",
                      borderTop: "1px solid #2d2d4e",
                    }}
                  >
                    <td className="px-6 py-3.5" style={{ color: "#e2e8f0" }}>
                      {row.feature}
                    </td>
                    {[row.pk, row.lf, row.pl].map((val, j) => (
                      <td key={j} className="px-6 py-3.5 text-center">
                        {typeof val === "boolean" ? (
                          val ? (
                            <CheckIcon />
                          ) : (
                            <XIcon />
                          )
                        ) : (
                          <span style={{ color: j === 0 ? "#6366f1" : "#94a3b8" }}>
                            {val}
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section
        className="py-24 border-t"
        style={{ borderColor: "#2d2d4e" }}
        id="faq"
      >
        <div className="max-w-2xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">
            Frequently asked questions
          </h2>
          <div className="space-y-4">
            {[
              {
                q: "What happens if I exceed my call limit?",
                a: "On the Free plan, calls above the limit return a 429 error with a clear message. We'll email you before you hit the limit. Upgrading is instant.",
              },
              {
                q: "Does PromptKit store my prompt data?",
                a: "Yes — your prompt content and version history are stored securely in our database. API call logs are retained for 90 days. You can export or delete your data at any time.",
              },
              {
                q: "Can I use multiple AI models?",
                a: "Absolutely. PromptKit supports GPT-4o-mini, GPT-4o, Claude 3.5 Haiku, Claude 3.5 Sonnet, and more. Set a default per prompt or override per API call.",
              },
              {
                q: "Is there a self-hosted option?",
                a: "Not yet, but it's on the roadmap. For now, our cloud offering is the only option. Sign up for the waitlist if self-hosting is important to you.",
              },
              {
                q: "How do I get started?",
                a: "Sign up for free, create a prompt in the dashboard, copy your API key, and install our SDK: npm install @promptkit/sdk. Your first API call takes less than 5 minutes.",
              },
            ].map((item) => (
              <details
                key={item.q}
                className="rounded-xl group"
                style={{
                  backgroundColor: "#1a1a2e",
                  border: "1px solid #2d2d4e",
                }}
              >
                <summary
                  className="px-6 py-4 cursor-pointer font-medium list-none flex items-center justify-between"
                  style={{ color: "#f1f5f9" }}
                >
                  {item.q}
                  <span className="text-indigo-400 ml-2">+</span>
                </summary>
                <p className="px-6 pb-4 text-sm leading-relaxed" style={{ color: "#94a3b8" }}>
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section
        className="py-20 border-t text-center"
        style={{ borderColor: "#2d2d4e", backgroundColor: "#1a1a2e" }}
      >
        <div className="max-w-2xl mx-auto px-6">
          <h2 className="text-3xl font-bold mb-4">
            Ready to stop hardcoding prompts?
          </h2>
          <p className="mb-8" style={{ color: "#94a3b8" }}>
            Join 500+ developers managing their AI prompts with PromptKit.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-semibold text-white text-lg transition-all"
            style={{ backgroundColor: "#6366f1" }}
          >
            Get started for free →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer
        className="border-t py-8"
        style={{ borderColor: "#2d2d4e" }}
      >
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-sm font-semibold" style={{ color: "#6366f1" }}>
            PromptKit
          </span>
          <p className="text-xs" style={{ color: "#64748b" }}>
            © {new Date().getFullYear()} ThreeStack. All rights reserved.
          </p>
          <div className="flex gap-4 text-xs" style={{ color: "#64748b" }}>
            <a href="#" className="hover:text-slate-300">Privacy</a>
            <a href="#" className="hover:text-slate-300">Terms</a>
            <a href="#faq" className="hover:text-slate-300">FAQ</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
