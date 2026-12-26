import { z } from "zod";
import { defaultModel } from "./llm";
import type { GenerationOptions, Settings } from "./types";

/** Saved settings: a missing or damaged field falls back to its default, the rest is kept. */
export const savedSettings: z.ZodType<Settings> = z.preprocess(
  (raw) => {
    // The first version saved one `apiKey`. Move it to the provider it belonged to.
    const old = z.object({ apiKey: z.string().min(1), provider: z.string().catch("anthropic") }).safeParse(raw);
    if (!old.success) return raw;
    const saved = raw as { keys?: Record<string, unknown> };
    const { provider, apiKey } = old.data;
    return { ...saved, keys: { ...saved.keys, [provider]: saved.keys?.[provider] || apiKey } };
  },
  z.object({
    provider: z.enum(["anthropic", "openai"]).catch("anthropic"),
    model: z.string().catch(defaultModel("anthropic")),
    keys: z
      .object({ anthropic: z.string().catch(""), openai: z.string().catch("") })
      .catch({ anthropic: "", openai: "" }),
  }),
);

export const savedOptions: z.ZodType<GenerationOptions> = z.object({
  tone: z.enum(["professional", "casual", "storyteller"]).catch("professional"),
  length: z.enum(["short", "medium", "long"]).catch("medium"),
  styleId: z.string().catch("your-voice"),
  humble: z.boolean().catch(true),
  emoji: z.boolean().catch(false),
  hashtags: z.boolean().catch(true),
});
