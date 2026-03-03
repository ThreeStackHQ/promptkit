import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { workspaces } from "@promptkit/db";
import { eq } from "drizzle-orm";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [ws] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.userId, session.user.id))
    .limit(1);

  if (!ws) {
    return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
  }

  // SEC-011: only expose the plain API key once (first visit after account creation).
  // After apiKeyRevealedAt is stamped, subsequent requests return null for apiKeyPlain.
  const plainKey = session.user.apiKeyPlain ?? null;
  if (plainKey && !ws.apiKeyRevealedAt) {
    await db
      .update(workspaces)
      .set({ apiKeyRevealedAt: new Date() })
      .where(eq(workspaces.id, ws.id));
  }

  return NextResponse.json({
    id: ws.id,
    name: ws.name,
    plan: ws.plan,
    callsThisMonth: ws.callsThisMonth,
    apiKeyDisplay: `sk_...${ws.apiKey.slice(-4)}`,
    // Only return on first reveal (within token TTL window); null on subsequent calls
    apiKeyPlain: !ws.apiKeyRevealedAt ? (plainKey ?? null) : null,
  });
}
