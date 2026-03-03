export const dynamic = "force-dynamic";
import { authenticateApiKey } from "@/lib/apiAuth";
import { corsHeaders, corsResponse, jsonCors } from "@/lib/cors";
import { getLimits } from "@/lib/tier";
import { db } from "@/lib/db";
import { prompts, promptVersions, apiCalls } from "@promptkit/db";
import { eq, and, sql, gte, count } from "drizzle-orm";
import { z } from "zod";

export async function OPTIONS() {
  return corsResponse();
}

// GET /api/v1/prompts — list all prompts with version count + calls today
export async function GET(request: Request) {
  const workspace = await authenticateApiKey(request);
  if (!workspace) {
    return jsonCors({ error: "Unauthorized" }, 401);
  }

  const promptList = await db
    .select()
    .from(prompts)
    .where(eq(prompts.workspaceId, workspace.id));

  // For each prompt, get version count and calls today
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const enriched = await Promise.all(
    promptList.map(async (p) => {
      const [versionCount] = await db
        .select({ count: count() })
        .from(promptVersions)
        .where(eq(promptVersions.promptId, p.id));

      const [callsToday] = await db
        .select({ count: count() })
        .from(apiCalls)
        .where(
          and(
            eq(apiCalls.promptId, p.id),
            gte(apiCalls.calledAt, today)
          )
        );

      return {
        ...p,
        versionCount: versionCount?.count ?? 0,
        callsToday: callsToday?.count ?? 0,
      };
    })
  );

  return jsonCors({ prompts: enriched });
}

const createSchema = z.object({
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with dashes"),
  description: z.string().optional(),
  model: z.string().optional().default("gpt-4o-mini"),
  content: z.string().min(1),
  variables: z.array(z.string()).optional().default([]),
});

// POST /api/v1/prompts — create prompt
export async function POST(request: Request) {
  const workspace = await authenticateApiKey(request);
  if (!workspace) {
    return jsonCors({ error: "Unauthorized" }, 401);
  }

  // Plan limits
  const limits = getLimits(workspace.plan);
  const [existing] = await db
    .select({ count: count() })
    .from(prompts)
    .where(eq(prompts.workspaceId, workspace.id));

  if (Number(existing?.count ?? 0) >= limits.prompts) {
    return jsonCors(
      { error: `Plan limit reached. Upgrade to create more prompts (current: ${workspace.plan})` },
      403
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonCors({ error: "Invalid JSON" }, 400);
  }

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return jsonCors({ error: "Validation error", details: parsed.error.issues }, 400);
  }

  const { slug, description, model, content, variables } = parsed.data;

  // Check slug uniqueness in workspace
  const [existing2] = await db
    .select()
    .from(prompts)
    .where(and(eq(prompts.workspaceId, workspace.id), eq(prompts.slug, slug)))
    .limit(1);

  if (existing2) {
    return jsonCors({ error: `Prompt with slug "${slug}" already exists` }, 409);
  }

  // Create prompt (no activeVersionId yet)
  const [newPrompt] = await db
    .insert(prompts)
    .values({
      workspaceId: workspace.id,
      slug,
      description,
      model,
    })
    .returning();

  // Create version 1
  const [version] = await db
    .insert(promptVersions)
    .values({
      promptId: newPrompt.id,
      workspaceId: workspace.id,
      version: 1,
      content,
      variables,
    })
    .returning();

  // Set activeVersionId
  const [updated] = await db
    .update(prompts)
    .set({ activeVersionId: version.id })
    .where(eq(prompts.id, newPrompt.id))
    .returning();

  return jsonCors({ prompt: updated, version }, 201);
}
