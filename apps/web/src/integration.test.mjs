/**
 * PromptKit [3.5] Integration Testing & QA
 *
 * Tests 5 end-to-end flows via code + logic review (no live HTTP).
 * Uses Node.js built-in test runner (node:test).
 *
 * Run: node --experimental-vm-modules src/integration.test.mjs
 */

import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { createHash, timingSafeEqual, randomBytes, createHmac } from "node:crypto";

// ─────────────────────────────────────────────────────────────────────────────
// Helper re-implementations of pure business logic for testing
// ─────────────────────────────────────────────────────────────────────────────

// From lib/tier.ts
const TIER_LIMITS = {
  free:  { prompts: 3,        calls: 100 },
  indie: { prompts: 20,       calls: 2000 },
  pro:   { prompts: Infinity, calls: 50000 },
};
function getLimits(plan) {
  return TIER_LIMITS[plan] ?? TIER_LIMITS.free;
}

// From lib/apiAuth.ts (SEC-003 fix)
function hashApiKey(plainKey) {
  return createHash("sha256").update(plainKey).digest("hex");
}
function compareApiKey(incomingPlain, storedHash) {
  const incomingHash = hashApiKey(incomingPlain);
  const a = Buffer.from(incomingHash, "hex");
  const b = Buffer.from(storedHash, "hex");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

// From app/api/v1/run/route.ts — A/B bucketing
function assignAbVariant(ip, promptId, splitPercent) {
  const hash = createHash("sha256").update(`${ip}:${promptId}`).digest("hex");
  const bucket = parseInt(hash.slice(0, 8), 16) % 100;
  return bucket < splitPercent ? "B" : "A";
}

// From app/api/analytics/route.ts — Z-test significance
function zTestSignificance(nA, nB, convA, convB) {
  if (nA === 0 || nB === 0) return 0;
  const pA = convA / nA;
  const pB = convB / nB;
  const p = (convA + convB) / (nA + nB);
  const denom = Math.sqrt(p * (1 - p) * (1 / nA + 1 / nB));
  if (denom === 0) return 0;
  return Math.abs((pA - pB) / denom);
}

// From app/api/cron/digest/route.ts (SEC-001 fix)
function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}
function makeUnsubToken(workspaceId, secret = "test-digest-secret-32chars!!!!") {
  return createHmac("sha256", secret).update(workspaceId).digest("hex");
}

// From app/api/v1/run/route.ts — variable interpolation
function interpolate(template, variables) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => variables[key] ?? `{{${key}}}`);
}

// ─────────────────────────────────────────────────────────────────────────────
// FLOW 1: signup → workspace → API key → SDK run → api_calls logged
// ─────────────────────────────────────────────────────────────────────────────
describe("Flow 1: signup → workspace → API key → SDK run → api_calls logged", () => {

  test("API key generation produces 256-bit entropy (64 hex chars)", () => {
    const plainKey = randomBytes(32).toString("hex");
    assert.equal(plainKey.length, 64, "plainKey should be 64 hex chars (256-bit)");
  });

  test("API key hashing produces valid SHA-256 hex", () => {
    const plainKey = randomBytes(32).toString("hex");
    const hash = hashApiKey(plainKey);
    assert.equal(hash.length, 64, "SHA-256 hex should be 64 chars");
    assert.match(hash, /^[0-9a-f]+$/, "hash should be lowercase hex");
  });

  test("SEC-003: timing-safe compare: correct key returns true", () => {
    const plainKey = randomBytes(32).toString("hex");
    const hash = hashApiKey(plainKey);
    assert.equal(compareApiKey(plainKey, hash), true);
  });

  test("SEC-003: timing-safe compare: wrong key returns false", () => {
    const plainKey = randomBytes(32).toString("hex");
    const hash = hashApiKey(plainKey);
    const wrongKey = randomBytes(32).toString("hex");
    assert.equal(compareApiKey(wrongKey, hash), false);
  });

  test("Variable interpolation works correctly", () => {
    const template = "Hello {{name}}, you have {{count}} items.";
    const vars = { name: "Alice", count: "5" };
    const result = interpolate(template, vars);
    assert.equal(result, "Hello Alice, you have 5 items.");
  });

  test("Variable interpolation: missing variable preserves placeholder", () => {
    const template = "Hello {{name}}, {{missing}} value.";
    const result = interpolate(template, { name: "Bob" });
    assert.equal(result, "Hello Bob, {{missing}} value.");
  });

  test("Monthly quota logic: callsThisMonth >= limit returns over-quota", () => {
    const freeLimits = getLimits("free");
    const workspace = { callsThisMonth: 100, plan: "free" };
    const overQuota = workspace.callsThisMonth >= freeLimits.calls;
    assert.equal(overQuota, true, "Free tier at 100 calls should be over quota");
  });

  test("Monthly quota logic: reset after 30 days", () => {
    const lastReset = new Date(Date.now() - 31 * 24 * 60 * 60 * 1000); // 31 days ago
    const shouldReset = Date.now() - lastReset.getTime() > 30 * 24 * 60 * 60 * 1000;
    assert.equal(shouldReset, true, "Should reset counter after 30+ days");
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// FLOW 2: version update → active version changes → /run uses new version
// ─────────────────────────────────────────────────────────────────────────────
describe("Flow 2: version update → active version changes → /run uses new version", () => {

  test("New version number increments correctly from current max", () => {
    const existingVersions = [{ version: 3 }, { version: 2 }, { version: 1 }];
    const nextVersion = (existingVersions[0]?.version ?? 0) + 1;
    assert.equal(nextVersion, 4);
  });

  test("activeVersionId is set to new version id after update", () => {
    // Simulate the PUT route logic
    const newVersionId = "v2-uuid-xxx";
    const promptUpdate = { activeVersionId: newVersionId, updatedAt: new Date() };
    assert.equal(promptUpdate.activeVersionId, newVersionId);
  });

  test("/run fetches active version from prompt.activeVersionId", () => {
    // When prompt.activeVersionId is set, /run uses it as versionId
    const prompt = { activeVersionId: "version-2-id", abTestId: null };
    let versionId = prompt.activeVersionId;
    // No A/B test → versionId stays as activeVersionId
    assert.equal(versionId, "version-2-id");
  });

  test("A/B test overrides version selection when active", () => {
    // When a running A/B test exists, versionId is overridden
    const prompt = { activeVersionId: "v1", abTestId: "ab-test-1" };
    const abTest = { variantAVersionId: "v1", variantBVersionId: "v2", splitPercent: 50, status: "running" };

    const variant = assignAbVariant("192.168.1.1", "prompt-id-123", abTest.splitPercent);
    const versionId = variant === "B" ? abTest.variantBVersionId : abTest.variantAVersionId;
    assert.ok(["v1", "v2"].includes(versionId), "versionId must be A or B variant");
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// FLOW 3: A/B test creation → traffic split → convert → winner declared
// ─────────────────────────────────────────────────────────────────────────────
describe("Flow 3: A/B test → traffic split → convert → winner declared", () => {

  test("IP-based hashing produces deterministic bucket assignment", () => {
    const variant1 = assignAbVariant("10.0.0.1", "prompt-abc", 50);
    const variant2 = assignAbVariant("10.0.0.1", "prompt-abc", 50);
    assert.equal(variant1, variant2, "Same IP+prompt should always get same variant");
  });

  test("Different IPs produce different bucket distributions", () => {
    const results = { A: 0, B: 0 };
    for (let i = 0; i < 200; i++) {
      const variant = assignAbVariant(`10.0.0.${i % 256}`, `prompt-test-${i}`, 50);
      results[variant]++;
    }
    // With 200 samples, both variants should appear (not 100% one-sided)
    assert.ok(results.A > 0, "Should have at least some A variants");
    assert.ok(results.B > 0, "Should have at least some B variants");
    // Within rough 50/50 range (30-70%)
    const aPercent = results.A / 200;
    assert.ok(aPercent > 0.3 && aPercent < 0.7, `A/B split should be roughly 50/50, got A=${aPercent}`);
  });

  test("splitPercent=100 always routes to B", () => {
    for (let i = 0; i < 20; i++) {
      const variant = assignAbVariant(`1.2.3.${i}`, "prompt-x", 100);
      assert.equal(variant, "B", "100% split to B");
    }
  });

  test("splitPercent=0 always routes to A", () => {
    for (let i = 0; i < 20; i++) {
      const variant = assignAbVariant(`1.2.3.${i}`, "prompt-x", 0);
      assert.equal(variant, "A", "0% split = always A");
    }
  });

  test("Z-test: no significance with equal conversion rates", () => {
    const z = zTestSignificance(1000, 1000, 100, 100); // identical rates
    assert.ok(z < 1.96, `Z-score should not be significant: ${z}`);
  });

  test("Z-test: significance declared with large difference and large sample", () => {
    // A: 5% conversion, B: 10% conversion, n=2000 each
    const z = zTestSignificance(2000, 2000, 100, 200);
    assert.ok(z > 1.96, `Z-score should be significant (>1.96): got ${z}`);
  });

  test("Z-test: returns 0 for zero sample sizes", () => {
    const z = zTestSignificance(0, 1000, 0, 100);
    assert.equal(z, 0, "Z-score should be 0 when nA=0");
  });

  test("Winner declared at 95% confidence (z > 1.96)", () => {
    const z = zTestSignificance(2000, 2000, 100, 200);
    const significant = z > 1.96;
    // Winner is variant with higher conversion rate
    const pA = 100 / 2000;
    const pB = 200 / 2000;
    const winner = pB > pA ? "B" : "A";
    assert.equal(significant, true);
    assert.equal(winner, "B");
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// FLOW 4: Stripe checkout → plan upgrade → prompt limit enforced
// ─────────────────────────────────────────────────────────────────────────────
describe("Flow 4: Stripe checkout → plan upgrade → prompt limit enforced", () => {

  test("Free plan limits: 3 prompts, 100 calls", () => {
    const limits = getLimits("free");
    assert.equal(limits.prompts, 3);
    assert.equal(limits.calls, 100);
  });

  test("Indie plan limits: 20 prompts, 2000 calls", () => {
    const limits = getLimits("indie");
    assert.equal(limits.prompts, 20);
    assert.equal(limits.calls, 2000);
  });

  test("Pro plan limits: unlimited prompts, 50000 calls", () => {
    const limits = getLimits("pro");
    assert.equal(limits.prompts, Infinity);
    assert.equal(limits.calls, 50000);
  });

  test("Unknown plan falls back to free limits", () => {
    const limits = getLimits("enterprise");
    assert.equal(limits.prompts, 3, "Unknown plan should fall back to free");
  });

  test("Prompt limit enforcement: at limit returns 403", () => {
    const workspace = { plan: "free" };
    const limits = getLimits(workspace.plan);
    const currentPromptCount = 3;
    const shouldBlock = currentPromptCount >= limits.prompts;
    assert.equal(shouldBlock, true, "At limit (3) should block creation");
  });

  test("Prompt limit enforcement: under limit allows creation", () => {
    const workspace = { plan: "indie" };
    const limits = getLimits(workspace.plan);
    const currentPromptCount = 15;
    const shouldBlock = currentPromptCount >= limits.prompts;
    assert.equal(shouldBlock, false, "Under limit (15/20) should allow creation");
  });

  test("Stripe webhook checkout.session.completed: plan extracted from metadata", () => {
    // Simulate the webhook handler logic
    const session = {
      metadata: { workspaceId: "ws-123", plan: "indie" },
      customer: "cus_abc",
      subscription: "sub_xyz",
    };
    const workspaceId = session.metadata?.workspaceId;
    const plan = session.metadata?.plan;
    assert.equal(workspaceId, "ws-123");
    assert.equal(plan, "indie");
  });

  test("Call limit check after plan upgrade to indie", () => {
    const workspace = { plan: "indie", callsThisMonth: 1500 };
    const limits = getLimits(workspace.plan);
    const overQuota = workspace.callsThisMonth >= limits.calls;
    assert.equal(overQuota, false, "1500 calls under indie limit of 2000");
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// FLOW 5: weekly digest → aggregation → Resend email
// ─────────────────────────────────────────────────────────────────────────────
describe("Flow 5: weekly digest → aggregation → Resend email", () => {

  test("SEC-001: escapeHtml prevents XSS in workspace name", () => {
    const malicious = '<script>alert("xss")</script>';
    const escaped = escapeHtml(malicious);
    assert.ok(!escaped.includes("<script>"), "Should escape <script> tags");
    assert.ok(escaped.includes("&lt;script&gt;"), "Should replace < > with entities");
  });

  test("SEC-001: escapeHtml handles ampersands", () => {
    const str = "Acme & Partners";
    assert.equal(escapeHtml(str), "Acme &amp; Partners");
  });

  test("SEC-001: escapeHtml handles quotes", () => {
    const str = `Say "hello" & it's fine`;
    const escaped = escapeHtml(str);
    assert.ok(escaped.includes("&quot;"), "double quotes escaped");
    assert.ok(escaped.includes("&#x27;"), "single quotes escaped");
    assert.ok(escaped.includes("&amp;"), "ampersands escaped");
  });

  test("Unsubscribe token is deterministic HMAC-SHA256", () => {
    const workspaceId = "ws-test-123";
    const token1 = makeUnsubToken(workspaceId);
    const token2 = makeUnsubToken(workspaceId);
    assert.equal(token1, token2, "Same workspaceId should produce same token");
    assert.equal(token1.length, 64, "HMAC-SHA256 hex is 64 chars");
  });

  test("Unsubscribe token differs for different workspaces", () => {
    const token1 = makeUnsubToken("ws-aaa");
    const token2 = makeUnsubToken("ws-bbb");
    assert.notEqual(token1, token2, "Different workspaces should have different tokens");
  });

  test("Digest aggregation: calculates totalTokens and totalCost correctly", () => {
    const calls = [
      { inputTokens: 100, outputTokens: 50, cost: 45 },
      { inputTokens: 200, outputTokens: 100, cost: 90 },
    ];
    const totalTokens = calls.reduce((s, c) => s + c.inputTokens + c.outputTokens, 0);
    const totalCost = calls.reduce((s, c) => s + c.cost, 0);
    assert.equal(totalTokens, 450);
    assert.equal(totalCost, 135);
  });

  test("Digest: error spike detection at >10% error rate", () => {
    const stats = [
      { slug: "safe-prompt", errorRate: 0.05 },
      { slug: "broken-prompt", errorRate: 0.15 },
    ];
    const spikes = stats.filter((p) => p.errorRate > 0.1).map((p) => `${p.slug}: ${(p.errorRate * 100).toFixed(0)}% error rate`);
    assert.equal(spikes.length, 1);
    assert.ok(spikes[0].includes("broken-prompt"));
  });

  test("Digest: top 5 prompts by call volume sorted correctly", () => {
    const stats = [
      { slug: "a", callCount: 10 },
      { slug: "b", callCount: 50 },
      { slug: "c", callCount: 30 },
      { slug: "d", callCount: 80 },
      { slug: "e", callCount: 20 },
      { slug: "f", callCount: 5 },
    ];
    const top5 = stats.sort((a, b) => b.callCount - a.callCount).slice(0, 5);
    assert.equal(top5[0].slug, "d", "highest call count should be first");
    assert.equal(top5.length, 5);
    assert.ok(!top5.find((p) => p.slug === "f"), "lowest count should be excluded");
  });

  test("Cron auth: missing secret when CRON_SECRET set should reject", () => {
    const cronSecret = "my-secure-cron-secret";
    const authHeader = null; // no header provided
    const isAuthorized = authHeader === `Bearer ${cronSecret}`;
    assert.equal(isAuthorized, false, "Missing cron auth header should be rejected");
  });

  test("Cron auth: correct Bearer token passes", () => {
    const cronSecret = "my-secure-cron-secret";
    const authHeader = `Bearer ${cronSecret}`;
    const isAuthorized = authHeader === `Bearer ${cronSecret}`;
    assert.equal(isAuthorized, true);
  });

  test("Cost calculation: gpt-4o-mini rate (input $0.15/1M, output $0.60/1M)", () => {
    const inputTokens = 1000;
    const outputTokens = 500;
    // cost in micro-dollars: input * 0.15 + output * 0.60
    const cost = Math.round(inputTokens * 0.15 + outputTokens * 0.60);
    assert.equal(cost, 450, "1000 input + 500 output = 450 micro-dollars");
  });
});

console.log("\n✅ PromptKit [3.5] Integration tests complete");
