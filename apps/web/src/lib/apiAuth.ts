import { createHash, timingSafeEqual } from "crypto";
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
  apiKeyRevealedAt: Date | null;
  createdAt: Date;
};

export async function authenticateApiKey(request: Request): Promise<Workspace | null> {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;

  const key = authHeader.slice(7).trim();
  if (!key) return null;

  // SEC-003: Hash the incoming key and look up candidates by prefix to enable
  // timing-safe comparison without a full table scan.
  // We still compare the full SHA-256 hash using timingSafeEqual to prevent
  // timing oracle attacks on the comparison step.
  const incomingHash = createHash("sha256").update(key).digest("hex");
  const incomingHashBuf = Buffer.from(incomingHash, "hex");

  // Fetch workspace by hash (DB index lookup; timing difference is unavoidable
  // at the DB level, but we protect the application-layer comparison).
  const [workspace] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.apiKey, incomingHash))
    .limit(1);

  if (!workspace) return null;

  // SEC-003: Use timingSafeEqual to compare the hashes at the application layer
  // to prevent timing attacks on the comparison itself.
  const storedHashBuf = Buffer.from(workspace.apiKey, "hex");
  if (
    storedHashBuf.length !== incomingHashBuf.length ||
    !timingSafeEqual(storedHashBuf, incomingHashBuf)
  ) {
    return null;
  }

  return workspace as Workspace;
}
