import { getWritingStyle } from "./styles";
import type { GenerationOptions, WorkItem } from "./types";

const LENGTH_GUIDE: Record<GenerationOptions["length"], string> = {
  short: "about 40 to 70 words: a single punchy idea with a strong hook.",
  medium: "about 110 to 160 words: a hook, some substance, and a close.",
  long: "about 220 to 320 words: a fuller narrative with a hook, a build, and a reflective close.",
};

const TONE_GUIDE: Record<GenerationOptions["tone"], string> = {
  professional: "polished and credible, suitable for peers and recruiters.",
  casual: "relaxed and conversational, like talking to a fellow dev.",
  storyteller: "narrative and reflective, leading with a moment or arc.",
};

const TYPE_LABEL: Record<WorkItem["type"], string> = {
  pr: "a merged pull request",
  release: "a shipped release",
  repo: "a project / repository",
  commits: "recent commits (building in public)",
};

export function buildPrompt(
  item: WorkItem,
  options: GenerationOptions,
  authorName?: string,
): { system: string; user: string } {
  const writingStyle = getWritingStyle(options.styleId);

  const rules: string[] = [
    `Length: ${LENGTH_GUIDE[options.length]}`,
    `Tone: ${TONE_GUIDE[options.tone]}`,
    options.humble
      ? "Humble mode is ON: frame this as learning, building, and shipping rather than bragging. Avoid grandiosity, and let the work be quietly impressive."
      : "Confidence is welcome. Own the accomplishment without exaggerating.",
    options.emoji
      ? "Use a few tasteful emoji where they add warmth, but no more than one every couple of lines."
      : "Do NOT use any emoji.",
    options.hashtags
      ? "End with 2 to 4 relevant, specific hashtags (skip generic ones like #coding)."
      : "Do NOT include any hashtags.",
  ];

  const system = [
    "You are Loudship, an expert LinkedIn ghostwriter for software developers.",
    "You turn a developer's real engineering work into authentic, engaging LinkedIn posts.",
    "The author is often introverted or a non-native English speaker, so write clear, natural, idiomatic English. Never cringe, never corporate buzzword soup.",
    "Hard rules: never invent facts, metrics, or outcomes that are not in the provided work. If a detail is missing, write around it rather than fabricating it. No fake numbers.",
    "",
    `WRITING STYLE (${writingStyle.name}):`,
    writingStyle.style,
    "",
    "OUTPUT FORMAT:",
    "Return ONLY a JSON array of exactly 3 strings: three distinct variations of the post.",
    "Each string is a complete, ready-to-paste LinkedIn post. Use \\n for line breaks within a post.",
    "No commentary, no markdown fences, no object keys. Just the JSON array.",
    "",
    "CONSTRAINTS:",
    ...rules.map((r) => `- ${r}`),
  ].join("\n");

  const ctx: string[] = [
    `The author wants a LinkedIn post about ${TYPE_LABEL[item.type]}.`,
    "",
    "WORK DETAILS:",
    `- Title: ${item.title}`,
    `- Repository: ${item.repo}`,
    item.meta ? `- Signal: ${item.meta}` : "",
    item.date ? `- When: ${new Date(item.date).toDateString()}` : "",
    item.summary ? `- Details: ${item.summary}` : "",
  ].filter(Boolean);

  if (authorName) {
    ctx.push("", `The author's name is ${authorName} (write in their first-person voice).`);
  }

  ctx.push(
    "",
    "Write 3 distinct variations. Vary the hook and structure across them so the author has real choices.",
  );

  return { system, user: ctx.join("\n") };
}
