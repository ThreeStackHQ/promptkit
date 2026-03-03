export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { authenticateApiKey } from "@/lib/apiAuth";
import { db } from "@/lib/db";
import { prompts, workspaces, apiCalls } from "@promptkit/db";
import { and, eq, desc, count, gte, sql } from "drizzle-orm";

export async function GET(request: NextRequest) {
  let workspaceId: string | undefined;
  let workspacePlan = "free";

  const session = await auth();
  if (session?.user?.workspaceId) {
    workspaceId = session.user.workspaceId;
    workspacePlan = session.user.plan ?? "free";
  } else {
    const workspace = await authenticateApiKey(request);
    if (!workspace) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    workspaceId = workspace.id;
    workspacePlan = workspace.plan;
  }

  const [ws] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.id, workspaceId))
    .limit(1);

  // Total prompts
  const [promptCountRow] = await db
    .select({ count: count() })
    .from(prompts)
    .where(eq(prompts.workspaceId, workspaceId));
  const totalPrompts = Number(promptCountRow?.count ?? 0);

  // Top 5 prompts by call volume (all time)
  const allPrompts = await db
    .select()
    .from(prompts)
    .where(eq(prompts.workspaceId, workspaceId));

  const promptStats = await Promise.all(
    allPrompts.map(async (p) => {
      const [callCount] = await db
        .select({ count: count() })
        .from(apiCalls)
        .where(eq(apiCalls.promptId, p.id));
      return {
        id: p.id,
        slug: p.slug,
        description: p.description,
        callCount: Number(callCount?.count ?? 0),
      };
    })
  );

  const topPrompts = promptStats.sort((a, b) => b.callCount - a.callCount).slice(0, 5);

  return NextResponse.json({
    totalPrompts,
    totalCallsThisMonth: ws?.callsThisMonth ?? 0,
    plan: workspacePlan,
    topPrompts,
  });
}
