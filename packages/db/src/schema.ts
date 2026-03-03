import { pgTable, text, timestamp, integer, boolean, uuid, jsonb } from "drizzle-orm/pg-core";

// ── NextAuth Tables ─────────────────────────────────────────────────────────
export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name"),
  email: text("email").unique(),
  emailVerified: timestamp("email_verified", { mode: "date" }),
  image: text("image"),
});

export const accounts = pgTable("accounts", {
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  provider: text("provider").notNull(),
  providerAccountId: text("provider_account_id").notNull(),
  refresh_token: text("refresh_token"),
  access_token: text("access_token"),
  expires_at: integer("expires_at"),
  token_type: text("token_type"),
  scope: text("scope"),
  id_token: text("id_token"),
  session_state: text("session_state"),
});

export const sessions = pgTable("sessions", {
  sessionToken: text("session_token").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable("verification_tokens", {
  identifier: text("identifier").notNull(),
  token: text("token").notNull(),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

// ── Workspaces ───────────────────────────────────────────────────────────────
export const workspaces = pgTable("workspaces", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  userId: text("user_id").notNull(),
  apiKey: text("api_key").notNull().unique(),  // hashed SHA-256
  plan: text("plan").notNull().default("free"), // free | indie | pro
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  callsThisMonth: integer("calls_this_month").notNull().default(0),
  callsResetAt: timestamp("calls_reset_at").notNull().defaultNow(),
  digestOptOut: boolean("digest_opt_out").notNull().default(false),
  apiKeyRevealedAt: timestamp("api_key_revealed_at"),  // null = key never shown yet
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ── Prompts ──────────────────────────────────────────────────────────────────
export const prompts = pgTable("prompts", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  slug: text("slug").notNull(),         // e.g. "summarize-article"
  description: text("description"),
  model: text("model").notNull().default("gpt-4o-mini"),
  activeVersionId: uuid("active_version_id"),
  abTestId: uuid("ab_test_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// ── Prompt Versions ──────────────────────────────────────────────────────────
export const promptVersions = pgTable("prompt_versions", {
  id: uuid("id").primaryKey().defaultRandom(),
  promptId: uuid("prompt_id").notNull().references(() => prompts.id, { onDelete: "cascade" }),
  workspaceId: uuid("workspace_id").notNull(),
  version: integer("version").notNull(),
  content: text("content").notNull(),
  variables: jsonb("variables").$type<string[]>().default([]),
  notes: text("notes"),
  createdBy: text("created_by"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ── A/B Tests ────────────────────────────────────────────────────────────────
export const abTests = pgTable("ab_tests", {
  id: uuid("id").primaryKey().defaultRandom(),
  promptId: uuid("prompt_id").notNull().references(() => prompts.id, { onDelete: "cascade" }),
  workspaceId: uuid("workspace_id").notNull(),
  variantAVersionId: uuid("variant_a_version_id").notNull(),
  variantBVersionId: uuid("variant_b_version_id").notNull(),
  splitPercent: integer("split_percent").notNull().default(50),
  status: text("status").notNull().default("running"), // running | paused | completed
  winnerVersionId: uuid("winner_version_id"),
  startedAt: timestamp("started_at").notNull().defaultNow(),
  endedAt: timestamp("ended_at"),
});

// ── API Calls ────────────────────────────────────────────────────────────────
export const apiCalls = pgTable("api_calls", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull(),
  promptId: uuid("prompt_id").notNull(),
  versionId: uuid("version_id").notNull(),
  model: text("model").notNull(),
  inputTokens: integer("input_tokens").notNull().default(0),
  outputTokens: integer("output_tokens").notNull().default(0),
  latencyMs: integer("latency_ms").notNull().default(0),
  cost: integer("cost").notNull().default(0),  // micro-dollars
  abVariant: text("ab_variant"),               // "A" | "B" | null
  success: boolean("success").notNull().default(true),
  errorMessage: text("error_message"),
  calledAt: timestamp("called_at").notNull().defaultNow(),
});

// ── Conversions ──────────────────────────────────────────────────────────────
export const conversions = pgTable("conversions", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull(),
  promptId: uuid("prompt_id").notNull(),
  versionId: uuid("version_id").notNull(),
  abVariant: text("ab_variant"),
  convertedAt: timestamp("converted_at").notNull().defaultNow(),
});

// ── Subscriptions ────────────────────────────────────────────────────────────
export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  stripeSubscriptionId: text("stripe_subscription_id").notNull(),
  plan: text("plan").notNull(),
  status: text("status").notNull(),
  currentPeriodEnd: timestamp("current_period_end").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
