export const dynamic = "force-dynamic";
import { authenticateApiKey } from "@/lib/apiAuth";
import { corsResponse, jsonCors } from "@/lib/cors";
import { db } from "@/lib/db";
import { conversions, promptVersions } from "@promptkit/db";
import { eq } from "drizzle-orm";
import { z } from "zod";

export async function OPTIONS() {
  return corsResponse();
}

const convertSchema = z.object({
  versionId: z.string().uuid(),
  abVariant: z.enum(["A", "B"]).optional(),
});

export async function POST(request: Request) {
  const workspace = await authenticateApiKey(request);
  if (!workspace) return jsonCors({ error: "Unauthorized" }, 401);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonCors({ error: "Invalid JSON" }, 400);
  }

  const parsed = convertSchema.safeParse(body);
  if (!parsed.success) {
    return jsonCors({ error: "Validation error", details: parsed.error.issues }, 400);
  }

  const { versionId, abVariant } = parsed.data;

  // Verify the version belongs to this workspace
  const [version] = await db
    .select()
    .from(promptVersions)
    .where(eq(promptVersions.id, versionId))
    .limit(1);

  if (!version || version.workspaceId !== workspace.id) {
    return jsonCors({ error: "Version not found" }, 404);
  }

  await db.insert(conversions).values({
    workspaceId: workspace.id,
    promptId: version.promptId,
    versionId,
    abVariant: abVariant ?? null,
  });

  return jsonCors({ success: true });
}
