-- PromptKit Initial Migration

-- NextAuth tables
CREATE TABLE IF NOT EXISTS "users" (
  "id" text PRIMARY KEY NOT NULL,
  "name" text,
  "email" text UNIQUE,
  "email_verified" timestamp,
  "image" text
);

CREATE TABLE IF NOT EXISTS "accounts" (
  "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "type" text NOT NULL,
  "provider" text NOT NULL,
  "provider_account_id" text NOT NULL,
  "refresh_token" text,
  "access_token" text,
  "expires_at" integer,
  "token_type" text,
  "scope" text,
  "id_token" text,
  "session_state" text
);

CREATE TABLE IF NOT EXISTS "sessions" (
  "session_token" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "expires" timestamp NOT NULL
);

CREATE TABLE IF NOT EXISTS "verification_tokens" (
  "identifier" text NOT NULL,
  "token" text NOT NULL,
  "expires" timestamp NOT NULL
);

-- Workspaces
CREATE TABLE IF NOT EXISTS "workspaces" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "name" text NOT NULL,
  "user_id" text NOT NULL,
  "api_key" text NOT NULL UNIQUE,
  "plan" text NOT NULL DEFAULT 'free',
  "stripe_customer_id" text,
  "stripe_subscription_id" text,
  "calls_this_month" integer NOT NULL DEFAULT 0,
  "calls_reset_at" timestamp NOT NULL DEFAULT now(),
  "digest_opt_out" boolean NOT NULL DEFAULT false,
  "created_at" timestamp NOT NULL DEFAULT now()
);

-- Prompts
CREATE TABLE IF NOT EXISTS "prompts" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "workspace_id" uuid NOT NULL REFERENCES "workspaces"("id") ON DELETE CASCADE,
  "slug" text NOT NULL,
  "description" text,
  "model" text NOT NULL DEFAULT 'gpt-4o-mini',
  "active_version_id" uuid,
  "ab_test_id" uuid,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

-- Prompt Versions
CREATE TABLE IF NOT EXISTS "prompt_versions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "prompt_id" uuid NOT NULL REFERENCES "prompts"("id") ON DELETE CASCADE,
  "workspace_id" uuid NOT NULL,
  "version" integer NOT NULL,
  "content" text NOT NULL,
  "variables" jsonb DEFAULT '[]',
  "notes" text,
  "created_by" text,
  "created_at" timestamp NOT NULL DEFAULT now()
);

-- A/B Tests
CREATE TABLE IF NOT EXISTS "ab_tests" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "prompt_id" uuid NOT NULL REFERENCES "prompts"("id") ON DELETE CASCADE,
  "workspace_id" uuid NOT NULL,
  "variant_a_version_id" uuid NOT NULL,
  "variant_b_version_id" uuid NOT NULL,
  "split_percent" integer NOT NULL DEFAULT 50,
  "status" text NOT NULL DEFAULT 'running',
  "winner_version_id" uuid,
  "started_at" timestamp NOT NULL DEFAULT now(),
  "ended_at" timestamp
);

-- API Calls
CREATE TABLE IF NOT EXISTS "api_calls" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "workspace_id" uuid NOT NULL,
  "prompt_id" uuid NOT NULL,
  "version_id" uuid NOT NULL,
  "model" text NOT NULL,
  "input_tokens" integer NOT NULL DEFAULT 0,
  "output_tokens" integer NOT NULL DEFAULT 0,
  "latency_ms" integer NOT NULL DEFAULT 0,
  "cost" integer NOT NULL DEFAULT 0,
  "ab_variant" text,
  "success" boolean NOT NULL DEFAULT true,
  "error_message" text,
  "called_at" timestamp NOT NULL DEFAULT now()
);

-- Conversions
CREATE TABLE IF NOT EXISTS "conversions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "workspace_id" uuid NOT NULL,
  "prompt_id" uuid NOT NULL,
  "version_id" uuid NOT NULL,
  "ab_variant" text,
  "converted_at" timestamp NOT NULL DEFAULT now()
);

-- Subscriptions
CREATE TABLE IF NOT EXISTS "subscriptions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "workspace_id" uuid NOT NULL REFERENCES "workspaces"("id") ON DELETE CASCADE,
  "stripe_subscription_id" text NOT NULL,
  "plan" text NOT NULL,
  "status" text NOT NULL,
  "current_period_end" timestamp NOT NULL,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS "idx_prompts_workspace_slug" ON "prompts"("workspace_id", "slug");
CREATE INDEX IF NOT EXISTS "idx_api_calls_workspace_called_at" ON "api_calls"("workspace_id", "called_at");
CREATE INDEX IF NOT EXISTS "idx_api_calls_prompt_id" ON "api_calls"("prompt_id");
CREATE INDEX IF NOT EXISTS "idx_conversions_version_id" ON "conversions"("version_id");
