export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { authenticateApiKey } from "@/lib/apiAuth";
import { db } from "@/lib/db";
import { apiCalls, prompts, abTests, conversions, workspaces } from "@promptkit/db";
import { and, eq, gte, sql, count } from "drizzle-orm";

function getPeriodDate(period: string): Date {
  const days = period === "30d" ? 30 : 7;
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(0, 0, 0, 0);
  return d;
}

function calcP95(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.ceil(sorted.length * 0.95) - 1;
  return sorted[Math.max(0, idx)];
}

function zTestSignificance(nA: number, nB: number, convA: number, convB: number): number {
  if (nA === 0 || nB === 0) return 0;
  const pA = convA / nA;
  const pB = convB / nB;
  const p = (convA + convB) / (nA + nB);
  const denom = Math.sqrt(p * (1 - p) * (1 / nA + 1 / nB));
  if (denom === 0) return 0;
  return Math.abs((pA - pB) / denom);
}

export async function GET(request: NextRequest) {
  // Auth: session OR Bearer API key
  let workspaceId: string | undefined;

  const session = await auth();
  if (session?.user?.workspaceId) {
    workspaceId = session.user.workspaceId;
  } else {
    const workspace = await authenticateApiKey(request);
    if (!workspace) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    workspaceId = workspace.id;
  }

  const searchParams = request.nextUrl.searchParams;
  const promptId = searchParams.get("promptId");
  const period = searchParams.get("period") ?? "7d";
  const since = getPeriodDate(period);

  if (!promptId) {
    return NextResponse.json({ error: "promptId is required" }, { status: 400 });
  }

  // Verify prompt belongs to workspace
  const [prompt] = await db
    .select()
    .from(prompts)
    .where(and(eq(prompts.id, promptId), eq(prompts.workspaceId, workspaceId)))
    .limit(1);

  if (!prompt) return NextResponse.json({ error: "Prompt not found" }, { status: 404 });

  // Fetch all calls in period
  const calls = await db
    .select()
    .from(apiCalls)
    .where(and(eq(apiCalls.promptId, promptId), gte(apiCalls.calledAt, since)));

  const totalCalls = calls.length;
  const successCalls = calls.filter((c) => c.success);
  const failedCalls = calls.filter((c) => !c.success);

  const latencies = successCalls.map((c) => c.latencyMs);
  const avgLatencyMs = latencies.length > 0
    ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length)
    : 0;
  const p95LatencyMs = calcP95(latencies);

  const totalInputTokens = calls.reduce((s, c) => s + c.inputTokens, 0);
  const totalOutputTokens = calls.reduce((s, c) => s + c.outputTokens, 0);
  const totalCostMicro = calls.reduce((s, c) => s + c.cost, 0);
  const estimatedCostUSD = totalCostMicro / 1_000_000;
  const errorRate = totalCalls > 0 ? failedCalls.length / totalCalls : 0;

  // Calls by day
  const byDayMap = new Map<string, number>();
  for (const c of calls) {
    const date = c.calledAt.toISOString().slice(0, 10);
    byDayMap.set(date, (byDayMap.get(date) ?? 0) + 1);
  }
  const callsByDay = Array.from(byDayMap.entries())
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));

  // A/B test stats
  let abStats: Record<string, unknown> | null = null;
  if (prompt.abTestId) {
    const [abTest] = await db
      .select()
      .from(abTests)
      .where(eq(abTests.id, prompt.abTestId!))
      .limit(1);

    if (abTest) {
      const variantACalls = calls.filter((c) => c.abVariant === "A").length;
      const variantBCalls = calls.filter((c) => c.abVariant === "B").length;

      const convData = await db
        .select()
        .from(conversions)
        .where(and(eq(conversions.promptId, promptId), gte(conversions.convertedAt, since)));

      const variantAConversions = convData.filter((c) => c.abVariant === "A").length;
      const variantBConversions = convData.filter((c) => c.abVariant === "B").length;

      const significance = zTestSignificance(
        variantACalls,
        variantBCalls,
        variantAConversions,
        variantBConversions
      );

      abStats = {
        status: abTest.status,
        splitPercent: abTest.splitPercent,
        variantACallCount: variantACalls,
        variantBCallCount: variantBCalls,
        variantAConversions,
        variantBConversions,
        variantAConvRate: variantACalls > 0 ? variantAConversions / variantACalls : 0,
        variantBConvRate: variantBCalls > 0 ? variantBConversions / variantBCalls : 0,
        zScore: significance,
        significant: significance > 1.96, // 95% confidence
      };
    }
  }

  return NextResponse.json({
    promptId,
    period,
    totalCalls,
    avgLatencyMs,
    p95LatencyMs,
    totalInputTokens,
    totalOutputTokens,
    estimatedCostUSD,
    errorRate,
    callsByDay,
    abTest: abStats,
  });
}
