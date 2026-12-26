import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import type { Provider } from "./types";

/**
 * Client-side post generation.
 *
 * IMPORTANT: this runs in the browser using the user's own API key. The key is
 * read from localStorage and passed straight to the provider — it never touches
 * the Loudship server. `dangerouslyAllowBrowser` is intentional and required for
 * that "bring your own key, we never see it" model.
 */

export const MODELS: Record<Provider, { id: string; label: string }[]> = {
  anthropic: [
    { id: "claude-opus-4-8", label: "Claude Opus 4.8 (best writing)" },
    { id: "claude-sonnet-4-6", label: "Claude Sonnet 4.6 (fast and strong)" },
    { id: "claude-haiku-4-5", label: "Claude Haiku 4.5 (cheapest)" },
  ],
  openai: [
    { id: "gpt-4o", label: "GPT-4o" },
    { id: "gpt-4o-mini", label: "GPT-4o mini (cheapest)" },
    { id: "gpt-4.1", label: "GPT-4.1" },
    { id: "gpt-4.1-mini", label: "GPT-4.1 mini" },
  ],
};

export function defaultModel(provider: Provider): string {
  return MODELS[provider][0].id;
}

export const PROVIDERS: Record<Provider, { name: string; keyStart: string; keysPage: string }> = {
  anthropic: { name: "Anthropic", keyStart: "sk-ant-", keysPage: "https://console.anthropic.com/settings/keys" },
  openai: { name: "OpenAI", keyStart: "sk-", keysPage: "https://platform.openai.com/api-keys" },
};

export interface WritingError {
  text: string;
  /** The person can fix it in Settings. */
  fixInSettings?: boolean;
}

/** Turn a failed AI call into a plain sentence that says what to do next. */
export function explainError(e: unknown, provider: Provider): WritingError {
  const { name } = PROVIDERS[provider];
  const message = e instanceof Error ? e.message : "";
  const status = (e as { status?: unknown } | null)?.status;

  if (e instanceof Anthropic.APIConnectionError || e instanceof OpenAI.APIConnectionError)
    return { text: `Couldn't reach ${name}. Check your internet connection and try again.` };
  // Our own errors, such as an empty reply, are already plain sentences.
  if (typeof status !== "number") return { text: message || "Something went wrong. Try again." };
  // OpenAI answers 429 when you're out of credit, where "wait and retry" would be wrong.
  if (/insufficient|quota|billing|credit/i.test(message))
    return { text: `${name} says there's a billing problem. Check your plan and credit there.` };
  if (status === 401) return { text: `${name} didn't accept your API key.`, fixInSettings: true };
  if (status === 403 || status === 404)
    return { text: "Your key can't use this model. Pick another one.", fixInSettings: true };
  if (status === 429) return { text: `${name} is limiting requests. Wait a minute and try again.` };
  if (status >= 500) return { text: `${name} is having trouble. Try again in a few minutes.` };
  return { text: `${name} refused the request (error ${status}). Try another model or piece of work.` };
}

interface GenerateArgs {
  provider: Provider;
  apiKey: string;
  model: string;
  system: string;
  user: string;
}

export async function generatePosts(args: GenerateArgs): Promise<string[]> {
  const { provider, apiKey, model, system, user } = args;

  if (provider === "anthropic") {
    const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
    // NOTE: do not pass temperature/top_p — those 400 on Opus 4.8 / 4.7.
    const resp = await client.messages.create({
      model,
      max_tokens: 2048,
      system,
      messages: [{ role: "user", content: user }],
    });
    const text = resp.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("\n");
    // Safety classifiers can decline (stop_reason "refusal") with no usable text.
    const stop: string | null = resp.stop_reason;
    if (stop === "refusal") {
      throw new Error(
        "The model declined to write about this item. Try a different piece of work or adjust the tone.",
      );
    }
    if (!text.trim()) throw new Error("The model returned an empty response. Try again.");
    return parsePosts(text);
  }

  const client = new OpenAI({ apiKey, dangerouslyAllowBrowser: true });
  const resp = await client.chat.completions.create({
    model,
    temperature: 0.9,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
  });
  const choice = resp.choices[0];
  const refusal = choice?.message?.refusal;
  if (refusal) throw new Error(`The model declined to write this post: ${refusal}`);
  const text = choice?.message?.content ?? "";
  if (!text.trim()) throw new Error("The model returned an empty response. Try again.");
  return parsePosts(text);
}

/** Parse the model's reply into an array of post strings, defensively. */
export function parsePosts(raw: string): string[] {
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  // We ask for exactly 3 variations; never hand back more than that.
  const clamp = (arr: string[]) => arr.slice(0, 3);

  const tryArray = (s: string): string[] | null => {
    try {
      const parsed = JSON.parse(s);
      if (Array.isArray(parsed)) {
        const posts = parsed
          .map((p) => (typeof p === "string" ? p : typeof p?.post === "string" ? p.post : ""))
          .map((p) => p.trim())
          .filter(Boolean);
        return posts.length ? posts : null;
      }
    } catch {
      /* fall through */
    }
    return null;
  };

  // A JSON object keyed by index/variation (e.g. {"1": "...", "2": "..."} or
  // [{"post": "..."}] flattened to an object) — pull its string values.
  const tryObject = (s: string): string[] | null => {
    try {
      const parsed = JSON.parse(s);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        const posts = Object.values(parsed as Record<string, unknown>)
          .map((v) =>
            typeof v === "string"
              ? v
              : typeof (v as { post?: string })?.post === "string"
                ? (v as { post: string }).post
                : "",
          )
          .map((p) => p.trim())
          .filter(Boolean);
        return posts.length ? posts : null;
      }
    } catch {
      /* fall through */
    }
    return null;
  };

  const looksLikeJson = (s: string) => {
    const t = s.trim();
    if (!(t.startsWith("{") || t.startsWith("["))) return false;
    try {
      JSON.parse(t);
      return true;
    } catch {
      return false;
    }
  };

  // 1) Whole thing is a JSON array.
  const direct = tryArray(cleaned);
  if (direct) return clamp(direct);

  // 2) A JSON array is embedded somewhere in the text.
  const arrMatch = cleaned.match(/\[[\s\S]*\]/);
  if (arrMatch) {
    const embedded = tryArray(arrMatch[0]);
    if (embedded) return clamp(embedded);
  }

  // 2b) A JSON object instead of an array.
  const obj = tryObject(cleaned);
  if (obj) return clamp(obj);
  const objMatch = cleaned.match(/\{[\s\S]*\}/);
  if (objMatch) {
    const embeddedObj = tryObject(objMatch[0]);
    if (embeddedObj) return clamp(embeddedObj);
  }

  // 3) Fallback: split on blank-line-separated numbered blocks. Drop any block
  // that is itself raw JSON so we never render a JSON blob as a "draft".
  const blocks = cleaned
    .split(/\n\s*\n(?=\s*(?:\d+[.)]\s|Variation|Option))/i)
    .map((b) => b.replace(/^\s*(?:\d+[.)]\s|Variation\s*\d*:?\s*|Option\s*\d*:?\s*)/i, "").trim())
    .filter((b) => b && !looksLikeJson(b));
  if (blocks.length) return clamp(blocks);

  // Nothing usable. If the reply was malformed JSON, surface it as an error
  // (caught by Generator -> friendlyError) instead of showing the raw blob.
  if (looksLikeJson(cleaned)) {
    throw new Error("The model returned malformed output. Try regenerating.");
  }
  return [cleaned];
}
