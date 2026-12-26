import { afterEach, expect, it, vi } from "vitest";
import { GET } from "./route";

vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));

afterEach(() => vi.unstubAllEnvs());

it("shows sample work only when asked to", async () => {
  vi.stubEnv("SAMPLE_DATA", "");
  expect((await GET()).status).toBe(401);

  vi.stubEnv("SAMPLE_DATA", "1");
  const { items } = await (await GET()).json();
  expect(items.length).toBeGreaterThan(0);
  expect(items.every((i: { repo: string }) => i.repo.startsWith("sample-dev/"))).toBe(true);
});
