-- SEC-011: Add api_key_revealed_at to workspaces for one-time plain key reveal
ALTER TABLE "workspaces" ADD COLUMN "api_key_revealed_at" timestamp;
