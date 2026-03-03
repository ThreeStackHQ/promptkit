export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { workspaces, prompts, apiCalls, users } from "@promptkit/db";
import { and, eq, gte, count, desc, sql } from "drizzle-orm";
import { Resend } from "resend";
import { createHmac } from "crypto";

// SEC-001: Escape HTML special chars to prevent XSS in email templates
function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}

let _resend: Resend | null = null;
function getResend(): Resend {
  if (!_resend) _resend = new Resend(process.env.RESEND_API_KEY ?? "re_placeholder");
  return _resend;
}

function makeUnsubToken(workspaceId: string): string {
  return createHmac("sha256", process.env.DIGEST_SECRET ?? "digest-secret")
    .update(workspaceId)
    .digest("hex");
}

function formatUSD(microdollars: number): string {
  return `$${(microdollars / 1_000_000).toFixed(4)}`;
}

function buildEmailHtml(params: {
  workspaceName: string;
  topPrompts: Array<{ slug: string; callCount: number; errorRate: number }>;
  totalTokens: number;
  totalCostMicro: number;
  errorSpikes: string[];
  unsubUrl: string;
  baseUrl: string;
}): string {
  const { workspaceName, topPrompts, totalTokens, totalCostMicro, errorSpikes, unsubUrl, baseUrl } = params;

  // SEC-001: Escape all user-controlled values before inserting into HTML
  const safeWorkspaceName = escapeHtml(workspaceName);

  const promptRows = topPrompts
    .map(
      (p) => `
      <tr>
        <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;font-family:monospace">${escapeHtml(p.slug)}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;text-align:right">${p.callCount}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;text-align:right;color:${p.errorRate > 0.1 ? "#dc2626" : "#16a34a"}">${(p.errorRate * 100).toFixed(1)}%</td>
      </tr>`
    )
    .join("");

  const errorSection =
    errorSpikes.length > 0
      ? `<div style="background:#fef2f2;border:1px solid #fecaca;border-radius:6px;padding:12px;margin:16px 0">
          <strong style="color:#dc2626">⚠️ Error spikes detected:</strong>
          <ul style="margin:8px 0;padding-left:20px">
            ${errorSpikes.map((s) => `<li style="color:#7f1d1d">${escapeHtml(s)}</li>`).join("")}
          </ul>
        </div>`
      : "";

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="background:#f9fafb;font-family:sans-serif;margin:0;padding:24px">
  <div style="max-width:600px;margin:0 auto;background:white;border-radius:8px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.1)">
    <!-- Header -->
    <div style="background:#4f46e5;padding:24px 32px">
      <h1 style="color:white;margin:0;font-size:24px">PromptKit Weekly Digest</h1>
      <p style="color:#c7d2fe;margin:8px 0 0">${safeWorkspaceName}</p>
    </div>
    
    <!-- Body -->
    <div style="padding:32px">
      <h2 style="color:#111827;font-size:18px;margin:0 0 16px">Last 7 days</h2>
      
      <!-- Summary stats -->
      <div style="display:flex;gap:16px;margin-bottom:24px">
        <div style="flex:1;background:#f5f3ff;border-radius:6px;padding:16px;text-align:center">
          <div style="font-size:24px;font-weight:bold;color:#4f46e5">${(totalTokens / 1000).toFixed(1)}K</div>
          <div style="font-size:12px;color:#6b7280">Tokens used</div>
        </div>
        <div style="flex:1;background:#f5f3ff;border-radius:6px;padding:16px;text-align:center">
          <div style="font-size:24px;font-weight:bold;color:#4f46e5">${formatUSD(totalCostMicro)}</div>
          <div style="font-size:12px;color:#6b7280">Estimated cost</div>
        </div>
      </div>
      
      ${errorSection}
      
      <!-- Top prompts table -->
      <h3 style="color:#374151;font-size:16px;margin:24px 0 12px">Top Prompts</h3>
      <table style="width:100%;border-collapse:collapse;font-size:14px">
        <thead>
          <tr style="background:#f9fafb">
            <th style="padding:8px 12px;text-align:left;color:#6b7280;font-weight:600;border-bottom:2px solid #e5e7eb">Slug</th>
            <th style="padding:8px 12px;text-align:right;color:#6b7280;font-weight:600;border-bottom:2px solid #e5e7eb">Calls</th>
            <th style="padding:8px 12px;text-align:right;color:#6b7280;font-weight:600;border-bottom:2px solid #e5e7eb">Error Rate</th>
          </tr>
        </thead>
        <tbody>
          ${promptRows || '<tr><td colspan="3" style="padding:16px;text-align:center;color:#9ca3af">No calls this week</td></tr>'}
        </tbody>
      </table>
      
      <!-- CTA -->
      <div style="text-align:center;margin:32px 0 16px">
        <a href="${baseUrl}/dashboard" 
           style="display:inline-block;background:#4f46e5;color:white;padding:12px 32px;border-radius:6px;text-decoration:none;font-weight:600">
          View Dashboard →
        </a>
      </div>
    </div>
    
    <!-- Footer -->
    <div style="background:#f9fafb;padding:16px 32px;text-align:center;border-top:1px solid #e5e7eb">
      <p style="color:#9ca3af;font-size:12px;margin:0">
        PromptKit · AI Prompt Management<br>
        <a href="${unsubUrl}" style="color:#6366f1">Unsubscribe from weekly digest</a>
      </p>
    </div>
  </div>
</body>
</html>`;
}

export async function GET(request: NextRequest) {
  // Optional: verify cron secret
  const authHeader = request.headers.get("Authorization");
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const baseUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  const since = new Date();
  since.setDate(since.getDate() - 7);

  // Get all workspaces not opted out
  const allWorkspaces = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.digestOptOut, false));

  let sent = 0;
  const errors: string[] = [];

  for (const ws of allWorkspaces) {
    try {
      // Get user email from users table
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.id, ws.userId))
        .limit(1);

      if (!user?.email) continue;

      // Get all prompts for this workspace
      const allPrompts = await db
        .select()
        .from(prompts)
        .where(eq(prompts.workspaceId, ws.id));

      if (allPrompts.length === 0) continue;

      // Get call stats per prompt for last 7 days
      const promptStats = await Promise.all(
        allPrompts.map(async (p) => {
          const calls = await db
            .select()
            .from(apiCalls)
            .where(and(eq(apiCalls.promptId, p.id), gte(apiCalls.calledAt, since)));

          const callCount = calls.length;
          if (callCount === 0) return null;

          const failed = calls.filter((c) => !c.success).length;
          const errorRate = callCount > 0 ? failed / callCount : 0;
          const tokens = calls.reduce((s, c) => s + c.inputTokens + c.outputTokens, 0);
          const cost = calls.reduce((s, c) => s + c.cost, 0);

          return { slug: p.slug, callCount, errorRate, tokens, cost };
        })
      );

      const validStats = promptStats.filter(Boolean) as Array<{
        slug: string; callCount: number; errorRate: number; tokens: number; cost: number;
      }>;

      if (validStats.length === 0) continue;

      const topPrompts = validStats.sort((a, b) => b.callCount - a.callCount).slice(0, 5);
      const totalTokens = validStats.reduce((s, p) => s + p.tokens, 0);
      const totalCostMicro = validStats.reduce((s, p) => s + p.cost, 0);
      const errorSpikes = validStats
        .filter((p) => p.errorRate > 0.1)
        .map((p) => `${p.slug}: ${(p.errorRate * 100).toFixed(0)}% error rate`);

      const unsubToken = makeUnsubToken(ws.id);
      const unsubUrl = `${baseUrl}/api/auth/unsubscribe?workspace=${ws.id}&token=${unsubToken}`;

      const html = buildEmailHtml({
        workspaceName: ws.name,
        topPrompts,
        totalTokens,
        totalCostMicro,
        errorSpikes,
        unsubUrl,
        baseUrl,
      });

      await getResend().emails.send({
        from: "PromptKit <digest@promptkit.threestack.io>",
        to: user.email,
        subject: `Your PromptKit weekly digest — ${new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" })}`,
        html,
      });

      sent++;
    } catch (err) {
      errors.push(`workspace ${ws.id}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  return NextResponse.json({ sent, errors, total: allWorkspaces.length });
}
