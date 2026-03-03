import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  NEXTAUTH_SECRET: z.string().min(1),
  NEXTAUTH_URL: z.string().url().optional(),
  GITHUB_CLIENT_ID: z.string().optional().default(""),
  GITHUB_CLIENT_SECRET: z.string().optional().default(""),
  GOOGLE_CLIENT_ID: z.string().optional().default(""),
  GOOGLE_CLIENT_SECRET: z.string().optional().default(""),
  STRIPE_SECRET_KEY: z.string().optional().default("sk_test_placeholder"),
  STRIPE_WEBHOOK_SECRET: z.string().optional().default("whsec_placeholder"),
  STRIPE_INDIE_PRICE_ID: z.string().optional().default(""),
  STRIPE_PRO_PRICE_ID: z.string().optional().default(""),
  RESEND_API_KEY: z.string().optional().default(""),
  OPENAI_API_KEY: z.string().optional().default(""),
  DIGEST_SECRET: z.string().optional().default("digest-secret-placeholder"),
  CRON_SECRET: z.string().optional().default(""),
});

export const env = envSchema.parse(process.env);
