# PromptKit 🧠

> AI prompt management for indie SaaS — version, A/B test and monitor your prompts.
> The Langfuse/Humanloop alternative at **$9/mo**.

## What it does

Every indie SaaS with AI features has the same problem: prompts are hardcoded in the codebase. Changing a prompt means a redeploy. Testing a new prompt variant means... you don't.

**PromptKit** solves this:

```ts
import { PromptKit } from "@promptkit/sdk";

const pk = new PromptKit({ apiKey: process.env.PROMPTKIT_API_KEY });

// Prompt content lives in PromptKit dashboard, not your codebase
const result = await pk.run("summarize-article", {
  variables: { content: articleText, language: "English" },
});
```

## Features

- **Version control** — every prompt change is saved with a commit message
- **A/B testing** — split traffic between two variants, track conversion rates
- **Usage analytics** — token counts, latency, cost-per-call, error rates
- **Model support** — OpenAI, Anthropic, any OpenAI-compatible API
- **SDK** — `@promptkit/sdk` for Node.js (2-line setup)
- **Rollback** — one-click revert to any previous version
- **Environments** — staging vs production prompts
- **Weekly digest** — email report of your top prompts and costs

## Pricing

| Plan | Prompts | API Calls/mo | Versioning | A/B Testing |
|------|---------|-------------|------------|-------------|
| Free | 3 | 1,000 | ❌ | ❌ |
| Indie $9/mo | 20 | 50,000 | ✅ | ✅ |
| Pro $29/mo | Unlimited | 500,000 | ✅ | ✅ |

## Competitors

| Tool | Price | Why PromptKit wins |
|------|-------|-------------------|
| Langfuse | Self-hosted / $69+/mo cloud | Simpler, hosted, $9/mo |
| PromptLayer | $150+/mo | 16x cheaper |
| Humanloop | Sunsetting | Alternative for displaced users |
| Hardcoded prompts | $0 | No versioning, no A/B testing |

## Tech Stack

- **Frontend:** Next.js 14 + TypeScript + Tailwind CSS
- **Database:** Drizzle ORM + PostgreSQL (Neon)
- **Auth:** NextAuth v5 (GitHub + Google)
- **Payments:** Stripe
- **Email:** Resend
- **SDK:** @promptkit/sdk (Node.js)

## Monorepo

```
promptkit/
├── apps/
│   └── web/          # Next.js dashboard
├── packages/
│   ├── db/           # Drizzle schema & migrations
│   └── sdk/          # @promptkit/sdk npm package
└── turbo.json
```

## Getting Started

```bash
pnpm install
cp apps/web/.env.example apps/web/.env
pnpm dev
```

---

Built with ❤️ by [ThreeStack](https://threestack.io)
