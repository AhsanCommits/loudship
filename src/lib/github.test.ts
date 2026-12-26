import { afterEach, expect, it, vi } from "vitest";
import { getActivity } from "./github";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("keeps the rest of the feed when one part fails, and logs no private names", async () => {
  const repo = {
    full_name: "dev/secret-repo",
    name: "secret-repo",
    html_url: "https://github.com/dev/secret-repo",
    stargazers_count: 0,
    created_at: "2026-01-02T00:00:00Z",
  };
  vi.stubGlobal("fetch", async (url: string) => {
    if (url.endsWith("/user")) return Response.json({ login: "dev", name: null, avatar_url: "" });
    if (url.includes("/user/repos")) return Response.json([repo]);
    if (url.includes("/search/issues")) return Response.json({ items: "not a list" });
    return new Response("", { status: 403 });
  });
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

  const items = await getActivity("test-token");
  const lines = warn.mock.calls.map(([line]) => JSON.parse(line as string));

  expect(items.map((i) => i.id)).toEqual(["repo:dev/secret-repo"]);
  expect(lines.map((l) => [l.part, l.reason])).toEqual([
    ["merged_prs", "ZodError"],
    ["releases", "http_403"],
    ["commits", "http_403"],
  ]);
  expect(JSON.stringify(lines)).not.toMatch(/secret-repo|test-token|dev/);
});
