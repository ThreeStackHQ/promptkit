export const dynamic = "force-dynamic";
import { authenticateApiKey } from "@/lib/apiAuth";
import { corsResponse, jsonCors } from "@/lib/cors";
import { getLimits } from "@/lib/tier";
import { db } from "@/lib/db";
import { prompts, promptVersions, abTests, apiCalls, workspaces } from "@promptkit/db";
import { and, eq } from "drizzle-orm";
import { createHash } from "crypto";
import OpenAI from "openai";
import { z } from "zod";

export async function OPTIONS() {
  return corsResponse();
}

// In-memory rate limiter: 100 req/min per workspace
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(workspaceId: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(workspaceId);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(workspaceId, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 100) return false;
  entry.count++;
  return true;
}

let _openai: OpenAI | null = null;
function getOpenAI(): OpenAI {
  if (!_openai) _openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return _openai;
}

function interpolate(template: string, variables: Record<string, string>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => variables[key] ?? `{{${key}}}`);
}

const runSchema = z.object({
  slug: z.string().min(1),
  variables: z.record(z.string()).optional().default({}),
});

export async function POST(request: Request) {
  const workspace = await authenticateApiKey(request);
  if (!workspace) return jsonCors({ error: "Unauthorized" }, 401);

  // Rate limit
  if (!checkRateLimit(workspace.id)) {
    return jsonCors({ error: "Rate limit exceeded (100 req/min)" }, 429);
  }

  // Monthly quota check + reset if needed
  const limits = getLimits(workspace.plan);
  const now = new Date();
  const resetAt = new Date(workspace.callsResetAt);

  // Reset counter if > 30 days since last reset
  if (now.getTime() - resetAt.getTime() > 30 * 24 * 60 * 60 * 1000) {
    await db
      .update(workspaces)
      .set({ callsThisMonth: 0, callsResetAt: now })
      .where(eq(workspaces.id, workspace.id));
    workspace.callsThisMonth = 0;
  }

  if (workspace.callsThisMonth >= limits.calls) {
    return jsonCors(
      { error: `Monthly call limit reached (${limits.calls} for ${workspace.plan} plan)` },
      429
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonCors({ error: "Invalid JSON" }, 400);
  }

  const parsed = runSchema.safeParse(body);
  if (!parsed.success) {
    return jsonCors({ error: "Validation error", details: parsed.error.issues }, 400);
  }

  const { slug, variables } = parsed.data;

  // Fetch prompt
  const [prompt] = await db
    .select()
    .from(prompts)
    .where(and(eq(prompts.workspaceId, workspace.id), eq(prompts.slug, slug)))
    .limit(1);

  if (!prompt) return jsonCors({ error: `Prompt "${slug}" not found` }, 404);
  if (!prompt.activeVersionId) return jsonCors({ error: "Prompt has no active version" }, 400);

  // A/B test logic
  let versionId = prompt.activeVersionId;
  let abVariant: "A" | "B" | null = null;

  if (prompt.abTestId) {
    const [abTest] = await db
      .select()
      .from(abTests)
      .where(and(eq(abTests.id, prompt.abTestId), eq(abTests.status, "running")))
      .limit(1);

    if (abTest) {
      const callerIP =
        request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
        request.headers.get("x-real-ip") ??
        "unknown";
      const hash = createHash("sha256").update(`${callerIP}:${prompt.id}`).digest("hex");
      const bucket = parseInt(hash.slice(0, 8), 16) % 100;

      if (bucket < abTest.splitPercent) {
        versionId = abTest.variantBVersionId;
        abVariant = "B";
      } else {
        versionId = abTest.variantAVersionId;
        abVariant = "A";
      }
    }
  }

  // Fetch version
  const [version] = await db
    .select()
    .from(promptVersions)
    .where(eq(promptVersions.id, versionId))
    .limit(1);

  if (!version) return jsonCors({ error: "Version not found" }, 404);

  // Interpolate variables
  const interpolated = interpolate(version.content, variables as Record<string, string>);

  // Call OpenAI
  const model = prompt.model ?? "gpt-4o-mini";
  const startTime = Date.now();
  let content = "";
  let inputTokens = 0;
  let outputTokens = 0;
  let success = true;
  let errorMessage: string | undefined;

  try {
    const openai = getOpenAI();
    const response = await openai.chat.completions.create({
      model,
      messages: [{ role: "user", content: interpolated }],
    });

    content = response.choices[0]?.message?.content ?? "";
    inputTokens = response.usage?.prompt_tokens ?? 0;
    outputTokens = response.usage?.completion_tokens ?? 0;
  } catch (err) {
    success = false;
    errorMessage = err instanceof Error ? err.message : String(err);
    content = "";
  }

  const latencyMs = Date.now() - startTime;

  // Cost: gpt-4o-mini: input $0.15/1M = 0.15 microdollars/token, output $0.60/1M = 0.60 microdollars/token
  const cost = Math.round(inputTokens * 0.15 + outputTokens * 0.60);

  // Log to api_calls
  await db.insert(apiCalls).values({
    workspaceId: workspace.id,
    promptId: prompt.id,
    versionId,
    model,
    inputTokens,
    outputTokens,
    latencyMs,
    cost,
    abVariant,
    success,
    errorMessage,
  });

  // Increment callsThisMonth
  await db
    .update(workspaces)
    .set({ callsThisMonth: workspace.callsThisMonth + 1 })
    .where(eq(workspaces.id, workspace.id));

  if (!success) {
    return jsonCors({ error: "OpenAI call failed", message: errorMessage }, 502);
  }

  return jsonCors({
    content,
    model,
    inputTokens,
    outputTokens,
    latencyMs,
    versionId,
    abVariant,
  });
}
