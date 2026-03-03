export const dynamic = "force-dynamic";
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

  return NextResponse.json({
    id: ws.id,
    name: ws.name,
    plan: ws.plan,
    callsThisMonth: ws.callsThisMonth,
    apiKeyDisplay: `sk_...${ws.apiKey.slice(-4)}`,
    // Return plaintext key from session if available (only on first creation)
    apiKeyPlain: session.user.apiKeyPlain ?? undefined,
  });
}
