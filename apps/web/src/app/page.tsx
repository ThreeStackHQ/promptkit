import Link from "next/link";

const CODE_SNIPPET = `import { promptkit } from "@promptkit/sdk"

const pk = promptkit("sk_live_your_key")

const result = await pk.run("summarize-article", {
  content: article,
})

console.log(result.text)`;

const FEATURES = [
  {
    icon: "📝",
    title: "Prompt Versioning",
    desc: "Track every change to your prompts. Roll back to any version instantly. Never lose a working prompt again.",
  },
  {
    icon: "⚗️",
    title: "A/B Testing",
    desc: "Compare two prompt versions in production. Let real traffic determine which performs better.",
  },
  {
    icon: "📊",
    title: "Usage Analytics",
    desc: "Track calls, latency, costs, and error rates per prompt. Know exactly what each prompt costs.",
  },
  {
    icon: "🔌",
    title: "OpenAI Compatible",
    desc: "Drop-in replacement for direct API calls. Works with any OpenAI-compatible model.",
  },
];

const COMPARISON = [
  {
    feature: "Price",
    promptkit: "$9/mo",
    langfuse: "$49/mo",
    promptlayer: "$50/mo",
  },
  {
    feature: "Prompts",
    promptkit: "20 (Indie)",
    langfuse: "Unlimited",
    promptlayer: "Unlimited",
  },
  {
    feature: "A/B Testing",
    promptkit: "✅",
    langfuse: "✅",
    promptlayer: "❌",
  },
  {
    feature: "Free Plan",
    promptkit: "✅ 3 prompts",
    langfuse: "✅ Limited",
    promptlayer: "✅ Limited",
  },
  {
    feature: "Self-hostable",
    promptkit: "⚗️ Coming soon",
    langfuse: "✅",
    promptlayer: "❌",
  },
];

const PRICING = [
  {
    name: "Free",
    price: "$0",
    desc: "Perfect for side projects",
    features: ["3 prompts", "100 API calls/mo", "Version history", "Community support"],
    cta: "Get Started Free",
    href: "/login",
    highlight: false,
    style: "border-[#2d3748]",
    ctaStyle: "bg-[#2d3748] hover:bg-[#374151] text-[#f1f5f9]",
  },
  {
    name: "Indie",
    price: "$9",
    desc: "For indie hackers shipping fast",
    features: [
      "20 prompts",
      "2,000 API calls/mo",
      "A/B testing",
      "Analytics dashboard",
      "Email support",
    ],
    cta: "Start Indie →",
    href: "/login",
    highlight: true,
    style: "border-[#10b981]",
    ctaStyle: "bg-[#10b981] hover:bg-[#059669] text-white",
  },
  {
    name: "Pro",
    price: "$29",
    desc: "For teams and growing products",
    features: [
      "Unlimited prompts",
      "50,000 API calls/mo",
      "A/B testing",
      "Advanced analytics",
      "Priority support",
      "Custom model configs",
    ],
    cta: "Start Pro →",
    href: "/login",
    highlight: false,
    style: "border-[#8b5cf6]",
    ctaStyle: "bg-[#8b5cf6] hover:bg-[#7c3aed] text-white",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0d1117] text-[#f1f5f9]">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-[#0d1117]/90 backdrop-blur border-b border-[#2d3748]">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-xl">⚡</span>
            <span className="font-bold text-[#f1f5f9] text-lg">PromptKit</span>
          </Link>
          <div className="hidden md:flex items-center gap-6 text-sm text-[#94a3b8]">
            <a href="#features" className="hover:text-[#f1f5f9] transition-colors">Features</a>
            <a href="#pricing" className="hover:text-[#f1f5f9] transition-colors">Pricing</a>
            <a href="#" className="hover:text-[#f1f5f9] transition-colors">API Docs</a>
          </div>
          <Link
            href="/login"
            className="px-4 py-2 bg-[#10b981] hover:bg-[#059669] text-white rounded-lg text-sm font-medium transition-colors"
          >
            Start Free →
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-4 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-[#1e2333] border border-[#2d3748] rounded-full px-4 py-1.5 text-xs text-[#94a3b8] mb-6">
          <span className="text-[#10b981]">✦</span>
          Langfuse alternative at 1/20th the price
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-[#f1f5f9] mb-4 leading-tight">
          Manage AI Prompts{" "}
          <span className="text-[#10b981]">Like a Pro</span>
        </h1>
        <p className="text-lg text-[#94a3b8] max-w-xl mx-auto mb-8">
          Version control, A/B testing, and monitoring for your AI prompts.
          Langfuse at 1/20th the price.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/login"
            className="px-6 py-3 bg-[#10b981] hover:bg-[#059669] text-white rounded-xl font-semibold transition-colors"
          >
            Start for Free — No CC Required
          </Link>
          <a
            href="#pricing"
            className="px-6 py-3 bg-[#1e2333] border border-[#2d3748] hover:border-[#4a5568] text-[#f1f5f9] rounded-xl font-semibold transition-colors"
          >
            View Pricing
          </a>
        </div>
      </section>

      {/* Code snippet */}
      <section className="max-w-2xl mx-auto px-4 pb-20">
        <div className="bg-[#0f172a] border border-[#2d3748] rounded-2xl overflow-hidden shadow-2xl">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-[#2d3748]">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="ml-2 text-xs text-[#94a3b8] font-mono">app.ts</span>
          </div>
          <pre className="p-5 text-sm font-mono overflow-x-auto">
            <code className="text-[#f1f5f9]">{CODE_SNIPPET}</code>
          </pre>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-5xl mx-auto px-4 pb-20">
        <h2 className="text-2xl font-bold text-center text-[#f1f5f9] mb-10">
          Everything you need to ship with confidence
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="bg-[#1e2333] border border-[#2d3748] rounded-xl p-6 hover:border-[#10b981]/40 transition-colors"
            >
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-bold text-[#f1f5f9] mb-2">{f.title}</h3>
              <p className="text-sm text-[#94a3b8]">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Comparison */}
      <section className="max-w-3xl mx-auto px-4 pb-20">
        <h2 className="text-2xl font-bold text-center text-[#f1f5f9] mb-8">
          How we compare
        </h2>
        <div className="bg-[#1e2333] border border-[#2d3748] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#2d3748]">
                  <th className="text-left px-5 py-4 text-sm text-[#94a3b8] font-semibold">Feature</th>
                  <th className="px-5 py-4 text-sm text-[#10b981] font-bold text-center">
                    ⚡ PromptKit
                  </th>
                  <th className="px-5 py-4 text-sm text-[#94a3b8] font-semibold text-center">
                    Langfuse
                  </th>
                  <th className="px-5 py-4 text-sm text-[#94a3b8] font-semibold text-center">
                    PromptLayer
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((row, i) => (
                  <tr
                    key={row.feature}
                    className={`border-b border-[#2d3748] ${i % 2 === 0 ? "" : "bg-[#1a2030]"}`}
                  >
                    <td className="px-5 py-3.5 text-sm text-[#94a3b8]">{row.feature}</td>
                    <td className="px-5 py-3.5 text-sm text-[#10b981] font-semibold text-center">
                      {row.promptkit}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-[#94a3b8] text-center">{row.langfuse}</td>
                    <td className="px-5 py-3.5 text-sm text-[#94a3b8] text-center">{row.promptlayer}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-5xl mx-auto px-4 pb-20">
        <h2 className="text-2xl font-bold text-center text-[#f1f5f9] mb-3">
          Simple, transparent pricing
        </h2>
        <p className="text-center text-[#94a3b8] mb-10">
          No surprise bills. Cancel anytime.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PRICING.map((plan) => (
            <div
              key={plan.name}
              className={`relative bg-[#1e2333] border-2 rounded-2xl p-6 flex flex-col ${plan.style} ${
                plan.highlight ? "shadow-lg shadow-[#10b981]/10" : ""
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#10b981] text-white text-xs font-bold px-3 py-1 rounded-full">
                  Most Popular
                </div>
              )}
              <div className="mb-4">
                <h3 className="font-bold text-[#f1f5f9] text-lg">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-3xl font-bold text-[#f1f5f9]">{plan.price}</span>
                  <span className="text-[#94a3b8] text-sm">/mo</span>
                </div>
                <p className="text-xs text-[#94a3b8] mt-1">{plan.desc}</p>
              </div>
              <ul className="space-y-2 flex-1 mb-6">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-[#94a3b8]">
                    <span className="text-[#10b981]">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href={plan.href}
                className={`w-full py-2.5 rounded-xl text-sm font-semibold text-center transition-colors ${plan.ctaStyle}`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* SDK section */}
      <section className="max-w-5xl mx-auto px-4 pb-20">
        <div className="bg-[#0f172a] border border-[#2d3748] rounded-2xl p-8 flex flex-col md:flex-row gap-8 items-center">
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-[#f1f5f9] mb-3">
              Install the SDK in 30 seconds
            </h2>
            <p className="text-[#94a3b8] text-sm mb-4">
              One package. Zero configuration. Works with your existing OpenAI setup.
            </p>
            <div className="bg-[#0d1117] border border-[#2d3748] rounded-lg px-4 py-3 font-mono text-sm text-[#10b981]">
              npm install @promptkit/sdk
            </div>
          </div>
          <div className="flex-1">
            <div className="bg-[#0d1117] border border-[#2d3748] rounded-xl p-4">
              <pre className="text-xs font-mono text-[#f1f5f9] overflow-x-auto">{`// Before PromptKit
const res = await openai.chat.completions.create({
  model: "gpt-4o-mini",
  messages: [{ role: "system", content: yourPrompt }],
})

// After PromptKit (same result, managed)
const res = await pk.run("your-prompt-slug", vars)`}</pre>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-2xl mx-auto px-4 pb-20 text-center">
        <h2 className="text-3xl font-bold text-[#f1f5f9] mb-4">
          Start managing your prompts today
        </h2>
        <p className="text-[#94a3b8] mb-6">
          Free forever for small projects. Upgrade when you need more.
        </p>
        <Link
          href="/login"
          className="inline-block px-8 py-3.5 bg-[#10b981] hover:bg-[#059669] text-white rounded-xl font-semibold transition-colors text-lg"
        >
          Get Started Free →
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#2d3748] py-8">
        <div className="max-w-5xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-lg">⚡</span>
            <span className="font-bold text-[#f1f5f9]">PromptKit</span>
          </div>
          <p className="text-sm text-[#94a3b8]">© 2026 PromptKit. All rights reserved.</p>
          <div className="flex gap-4 text-sm text-[#94a3b8]">
            <a href="#" className="hover:text-[#f1f5f9] transition-colors">Privacy</a>
            <a href="#" className="hover:text-[#f1f5f9] transition-colors">Terms</a>
            <a href="#" className="hover:text-[#f1f5f9] transition-colors">Docs</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
