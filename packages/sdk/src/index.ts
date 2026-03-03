/**
 * @promptkit/sdk
 * 
 * Usage:
 *   import { PromptKit } from "@promptkit/sdk";
 *   const pk = new PromptKit({ apiKey: process.env.PROMPTKIT_API_KEY });
 *   const result = await pk.run("summarize-article", { content: articleText });
 */

const PROMPTKIT_API_URL = "https://api.promptkit.threestack.io";

export interface PromptKitOptions {
  apiKey: string;
  baseUrl?: string;
}

export interface RunOptions {
  variables?: Record<string, string>;
  stream?: false;   // streaming v2 feature
}

export interface RunResult {
  content: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
  versionId: string;
  abVariant?: "A" | "B";
}

export class PromptKit {
  private apiKey: string;
  private baseUrl: string;

  constructor(options: PromptKitOptions) {
    if (!options.apiKey) throw new Error("PromptKit: apiKey is required");
    this.apiKey = options.apiKey;
    this.baseUrl = options.baseUrl ?? PROMPTKIT_API_URL;
  }

  /**
   * Run a prompt by slug. Variables are interpolated into {{variable}} placeholders.
   */
  async run(slug: string, options: RunOptions = {}): Promise<RunResult> {
    const start = Date.now();
    const res = await fetch(`${this.baseUrl}/v1/run`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        slug,
        variables: options.variables ?? {},
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`PromptKit error (${res.status}): ${err}`);
    }

    const data = await res.json() as RunResult;
    return data;
  }

  /**
   * Record a conversion event for A/B testing (e.g., user clicked CTA, completed purchase).
   * Used to determine which prompt variant performed better.
   */
  async convert(versionId: string, abVariant?: "A" | "B"): Promise<void> {
    await fetch(`${this.baseUrl}/v1/convert`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ versionId, abVariant }),
    });
  }
}
