export const TIER_LIMITS = {
  free: { prompts: 3, calls: 100 },
  indie: { prompts: 20, calls: 2000 },
  pro: { prompts: Infinity, calls: 50000 },
} as const;

export type Plan = keyof typeof TIER_LIMITS;

export function getLimits(plan: string): { prompts: number; calls: number } {
  return TIER_LIMITS[plan as Plan] ?? TIER_LIMITS.free;
}
