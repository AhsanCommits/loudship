import { describe, expect, it } from "vitest";
import { savedOptions, savedSettings } from "./saved";
import { githubUserCookie, linkedinUser, readCookie } from "./schemas";

describe("saved settings", () => {
  it("starts from the defaults when nothing useful is saved", () => {
    expect(savedSettings.parse({}).keys).toEqual({ anthropic: "", openai: "" });
    expect(savedOptions.parse({}).tone).toBe("professional");
  });

  it("replaces only the damaged field", () => {
    const options = savedOptions.parse({ tone: "shouting", length: "long", emoji: true });
    expect(options).toMatchObject({ tone: "professional", length: "long", emoji: true });
  });

  it("keeps a key saved by the first version", () => {
    const settings = savedSettings.parse({ provider: "openai", model: "m", apiKey: "old-key" });
    expect(settings).toEqual({ provider: "openai", model: "m", keys: { anthropic: "", openai: "old-key" } });
  });

  it("does not let an old key replace a newer one", () => {
    const settings = savedSettings.parse({ provider: "openai", apiKey: "old", keys: { openai: "new" } });
    expect(settings.keys.openai).toBe("new");
  });
});

describe("readCookie", () => {
  it("ignores a cookie that is not JSON or has the wrong shape", () => {
    expect(readCookie(githubUserCookie, "not json")).toBeUndefined();
    expect(readCookie(githubUserCookie, '{"login":42}')).toBeUndefined();
    expect(readCookie(githubUserCookie, '{"login":"dev","name":null}')).toMatchObject({ login: "dev" });
  });
});

it("accepts a LinkedIn profile without a photo", () => {
  expect(linkedinUser.parse({ name: "Dev", picture: null })).toMatchObject({ name: "Dev" });
});
