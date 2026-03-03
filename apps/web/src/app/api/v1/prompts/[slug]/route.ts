export const dynamic = "force-dynamic";
import { authenticateApiKey } from "@/lib/apiAuth";
import { corsResponse, jsonCors } from "@/lib/cors";
import { db } from "@/lib/db";
import { prompts, promptVersions } from "@promptkit/db";
import { and, eq, desc } from "drizzle-orm";
import { z } from "zod";

export async function OPTIONS() {
  return corsResponse();
}

// GET /api/v1/prompts/[slug]
export async function GET(
  request: Request,
  { params }: { params: { slug: string } }
) {
  const workspace = await authenticateApiKey(request);
  if (!workspace) return jsonCors({ error: "Unauthorized" }, 401);

  const [prompt] = await db
    .select()
    .from(prompts)
    .where(and(eq(prompts.workspaceId, workspace.id), eq(prompts.slug, params.slug)))
    .limit(1);

  if (!prompt) return jsonCors({ error: "Prompt not found" }, 404);

  const versions = await db
    .select()
    .from(promptVersions)
    .where(eq(promptVersions.promptId, prompt.id))
    .orderBy(desc(promptVersions.version));

  const activeVersion = versions.find((v) => v.id === prompt.activeVersionId) ?? null;

  return jsonCors({ prompt, activeVersion, versions });
}

const updateSchema = z.object({
  content: z.string().min(1),
  variables: z.array(z.string()).optional(),
  model: z.string().optional(),
  notes: z.string().optional(),
  description: z.string().optional(),
});

// PUT /api/v1/prompts/[slug] — creates new version, sets as active
export async function PUT(
  request: Request,
  { params }: { params: { slug: string } }
) {
  const workspace = await authenticateApiKey(request);
  if (!workspace) return jsonCors({ error: "Unauthorized" }, 401);

  const [prompt] = await db
    .select()
    .from(prompts)
    .where(and(eq(prompts.workspaceId, workspace.id), eq(prompts.slug, params.slug)))
    .limit(1);

  if (!prompt) return jsonCors({ error: "Prompt not found" }, 404);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonCors({ error: "Invalid JSON" }, 400);
  }

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return jsonCors({ error: "Validation error", details: parsed.error.issues }, 400);
  }

  const { content, variables, model, notes, description } = parsed.data;

  // Get current max version
  const versions = await db
    .select()
    .from(promptVersions)
    .where(eq(promptVersions.promptId, prompt.id))
    .orderBy(desc(promptVersions.version));

  const nextVersion = (versions[0]?.version ?? 0) + 1;

  // Create new version
  const [newVersion] = await db
    .insert(promptVersions)
    .values({
      promptId: prompt.id,
      workspaceId: workspace.id,
      version: nextVersion,
      content,
      variables: variables ?? (versions[0]?.variables ?? []),
      notes,
    })
    .returning();

  // Update prompt
  const updates: Partial<typeof prompt> = {
    activeVersionId: newVersion.id,
    updatedAt: new Date(),
  };
  if (model) updates.model = model;
  if (description !== undefined) updates.description = description;

  const [updated] = await db
    .update(prompts)
    .set(updates)
    .where(eq(prompts.id, prompt.id))
    .returning();

  return jsonCors({ prompt: updated, version: newVersion });
}

// DELETE /api/v1/prompts/[slug]
export async function DELETE(
  request: Request,
  { params }: { params: { slug: string } }
) {
  const workspace = await authenticateApiKey(request);
  if (!workspace) return jsonCors({ error: "Unauthorized" }, 401);

  const [prompt] = await db
    .select()
    .from(prompts)
    .where(and(eq(prompts.workspaceId, workspace.id), eq(prompts.slug, params.slug)))
    .limit(1);

  if (!prompt) return jsonCors({ error: "Prompt not found" }, 404);

  await db.delete(prompts).where(eq(prompts.id, prompt.id));

  return jsonCors({ success: true });
}
