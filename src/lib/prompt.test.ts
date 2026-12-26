import { describe, expect, it } from "vitest";
import { buildPrompt } from "./prompt";
import { WRITING_STYLES } from "./styles";
import type { GenerationOptions, WorkItem } from "./types";

const item: WorkItem = {
  id: "pr:1",
  type: "pr",
  title: "Cache the search index",
  summary: "",
  repo: "dev/example",
  url: "https://example.test",
  date: "2026-12-01T00:00:00Z",
};
const options: GenerationOptions = {
  tone: "casual",
  length: "short",
  styleId: "story-led",
  humble: false,
  emoji: false,
  hashtags: false,
};

describe("buildPrompt", () => {
  it.each(WRITING_STYLES)("uses the $name instructions", (style) => {
    expect(buildPrompt(item, { ...options, styleId: style.id }).system).toContain(style.style);
  });

  it("falls back to the plain style for an unknown style", () => {
    const { system } = buildPrompt(item, { ...options, styleId: "removed-style" });
    expect(system).toContain(WRITING_STYLES[0].style);
  });
});
