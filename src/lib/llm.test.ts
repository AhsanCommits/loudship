import { describe, expect, it } from "vitest";
import { parsePosts } from "./llm";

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
