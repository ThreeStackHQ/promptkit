import { createHash } from "crypto";
import { db } from "./db";
import { workspaces } from "@promptkit/db";
import { eq } from "drizzle-orm";

export type Workspace = {
  id: string;
  name: string;
  userId: string;
  apiKey: string;
  plan: string;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  callsThisMonth: number;
  callsResetAt: Date;
  digestOptOut: boolean;
  createdAt: Date;
};

export async function authenticateApiKey(request: Request): Promise<Workspace | null> {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;

  const key = authHeader.slice(7).trim();
  if (!key) return null;

  const hash = createHash("sha256").update(key).digest("hex");

  const [workspace] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.apiKey, hash))
    .limit(1);

  return (workspace as Workspace) ?? null;
}
