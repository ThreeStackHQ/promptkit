import { pgTable, text, timestamp, integer, boolean, uuid, jsonb } from "drizzle-orm/pg-core";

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
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const prompts = pgTable("prompts", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  slug: text("slug").notNull(),         // e.g. "summarize-article" — used in SDK calls
  description: text("description"),
  model: text("model").notNull().default("gpt-4o-mini"),
  activeVersionId: uuid("active_version_id"),  // FK set after version created
  abTestId: uuid("ab_test_id"),               // FK to ab_tests if A/B test active
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const promptVersions = pgTable("prompt_versions", {
  id: uuid("id").primaryKey().defaultRandom(),
  promptId: uuid("prompt_id").notNull().references(() => prompts.id, { onDelete: "cascade" }),
  workspaceId: uuid("workspace_id").notNull(),
  version: integer("version").notNull(),          // 1, 2, 3 ...
  content: text("content").notNull(),              // system prompt text
  variables: jsonb("variables").$type<string[]>().default([]), // ["content", "language"]
  notes: text("notes"),                            // commit message
  createdBy: text("created_by"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const abTests = pgTable("ab_tests", {
  id: uuid("id").primaryKey().defaultRandom(),
  promptId: uuid("prompt_id").notNull().references(() => prompts.id, { onDelete: "cascade" }),
  workspaceId: uuid("workspace_id").notNull(),
  variantAVersionId: uuid("variant_a_version_id").notNull(),
  variantBVersionId: uuid("variant_b_version_id").notNull(),
  splitPercent: integer("split_percent").notNull().default(50),  // % traffic to variant B
  status: text("status").notNull().default("running"),           // running | paused | completed
  winnerVersionId: uuid("winner_version_id"),
  startedAt: timestamp("started_at").notNull().defaultNow(),
  endedAt: timestamp("ended_at"),
});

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
