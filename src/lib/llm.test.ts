import { describe, expect, it } from "vitest";
import { explainError, parsePosts } from "./llm";

describe("parsePosts", () => {
  it.each([
    ["a JSON array", '["one","two","three"]', ["one", "two", "three"]],
    ["a fenced JSON array", '```json\n["one","two"]\n```', ["one", "two"]],
    ["an array inside other text", 'Here you go: ["one","two"] Enjoy!', ["one", "two"]],
    ["an array of { post } objects", '[{"post":"one"},{"post":"two"}]', ["one", "two"]],
    ["an object of drafts", '{"1":"one","2":"two"}', ["one", "two"]],
    ["numbered plain text", "1. one\n\n2. two", ["one", "two"]],
    ["plain text", "just one post", ["just one post"]],
  ])("reads %s", (_name, raw, expected) => {
    expect(parsePosts(raw)).toEqual(expected);
  });

  it("keeps line breaks inside a draft", () => {
    expect(parsePosts('["first line\\n\\nsecond line"]')).toEqual(["first line\n\nsecond line"]);
  });

  it("never returns more than three drafts", () => {
    expect(parsePosts('["1","2","3","4"]')).toHaveLength(3);
  });

  it("throws instead of showing JSON with no drafts in it", () => {
    expect(() => parsePosts("[]")).toThrow(/malformed/);
  });
});

describe("explainError", () => {
  const failed = (status: number, message = "") => Object.assign(new Error(message), { status });

  it("sends people to Settings only for things they can fix there", () => {
    expect(explainError(failed(401), "anthropic").fixInSettings).toBe(true);
    expect(explainError(failed(404, '{"error":"not_found"}'), "openai").fixInSettings).toBe(true);
    expect(explainError(failed(529), "anthropic").fixInSettings).toBeUndefined();
  });

  it("does not say wait when the account is out of credit", () => {
    expect(explainError(failed(429, "You exceeded your current quota"), "openai").text).toContain("billing");
    expect(explainError(failed(429), "openai").text).toContain("Wait a minute");
  });

  it("never shows a raw reply", () => {
    expect(explainError(failed(400, '{"type":"error"}'), "anthropic").text).not.toContain("{");
  });
});
