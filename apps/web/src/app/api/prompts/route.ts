export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { prompts, promptVersions, workspaces, apiCalls } from "@promptkit/db";
import { and, eq, gte, count, desc } from "drizzle-orm";
import { getLimits } from "@/lib/tier";
import { z } from "zod";

async function getWorkspace(userId: string) {
  const [ws] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.userId, userId))
    .limit(1);
  return ws ?? null;
}

// GET /api/prompts — list prompts (session auth)
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const workspace = await getWorkspace(session.user.id);
  if (!workspace) return NextResponse.json({ error: "Workspace not found" }, { status: 404 });

  const promptList = await db
    .select()
    .from(prompts)
    .where(eq(prompts.workspaceId, workspace.id))
    .orderBy(desc(prompts.createdAt));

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
        .where(and(eq(apiCalls.promptId, p.id), gte(apiCalls.calledAt, today)));

      return {
        ...p,
        versionCount: Number(versionCount?.count ?? 0),
        callsToday: Number(callsToday?.count ?? 0),
      };
    })
  );

  return NextResponse.json({ prompts: enriched });
}

const createSchema = z.object({
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  description: z.string().optional(),
  model: z.string().optional().default("gpt-4o-mini"),
  content: z.string().min(1),
  variables: z.array(z.string()).optional().default([]),
});

// POST /api/prompts — create prompt (session auth)
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const workspace = await getWorkspace(session.user.id);
  if (!workspace) return NextResponse.json({ error: "Workspace not found" }, { status: 404 });

  const limits = getLimits(workspace.plan);
  const [existing] = await db
    .select({ count: count() })
    .from(prompts)
    .where(eq(prompts.workspaceId, workspace.id));

  if (Number(existing?.count ?? 0) >= limits.prompts) {
    return NextResponse.json({ error: "Plan limit reached" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation error", details: parsed.error.issues }, { status: 400 });
  }

  const { slug, description, model, content, variables } = parsed.data;

  const [existing2] = await db
    .select()
    .from(prompts)
    .where(and(eq(prompts.workspaceId, workspace.id), eq(prompts.slug, slug)))
    .limit(1);

  if (existing2) {
    return NextResponse.json({ error: `Slug "${slug}" already exists` }, { status: 409 });
  }

  const [newPrompt] = await db
    .insert(prompts)
    .values({ workspaceId: workspace.id, slug, description, model })
    .returning();

  const [version] = await db
    .insert(promptVersions)
    .values({ promptId: newPrompt.id, workspaceId: workspace.id, version: 1, content, variables })
    .returning();

  const [updated] = await db
    .update(prompts)
    .set({ activeVersionId: version.id })
    .where(eq(prompts.id, newPrompt.id))
    .returning();

  return NextResponse.json({ prompt: updated, version }, { status: 201 });
}
