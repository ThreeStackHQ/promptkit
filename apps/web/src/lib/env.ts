import { z } from "zod";

// SEC-002: Critical secrets must be non-empty and not placeholder values.
// Stripe keys and digest secret must be real values in production.
const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  NEXTAUTH_SECRET: z.string().min(32, "NEXTAUTH_SECRET must be at least 32 chars"),
  NEXTAUTH_URL: z.string().url().optional(),
  GITHUB_CLIENT_ID: z.string().optional().default(""),
  GITHUB_CLIENT_SECRET: z.string().optional().default(""),
  GOOGLE_CLIENT_ID: z.string().optional().default(""),
  GOOGLE_CLIENT_SECRET: z.string().optional().default(""),
  // Stripe: must be set; reject placeholder values
  STRIPE_SECRET_KEY: z
    .string()
    .min(1, "STRIPE_SECRET_KEY is required")
    .refine((v) => v !== "sk_test_placeholder", "STRIPE_SECRET_KEY must not be a placeholder"),
  STRIPE_WEBHOOK_SECRET: z
    .string()
    .min(1, "STRIPE_WEBHOOK_SECRET is required")
    .refine((v) => v !== "whsec_placeholder", "STRIPE_WEBHOOK_SECRET must not be a placeholder"),
  STRIPE_INDIE_PRICE_ID: z.string().optional().default(""),
  STRIPE_PRO_PRICE_ID: z.string().optional().default(""),
  RESEND_API_KEY: z.string().optional().default(""),
  OPENAI_API_KEY: z.string().optional().default(""),
  // Digest HMAC secret: must be set to a real value
  DIGEST_SECRET: z
    .string()
    .min(16, "DIGEST_SECRET must be at least 16 chars")
    .refine((v) => v !== "digest-secret-placeholder", "DIGEST_SECRET must not be a placeholder"),
  CRON_SECRET: z.string().min(1), // SEC-007: required — no unauthenticated cron access
});

export const env = envSchema.parse(process.env);
