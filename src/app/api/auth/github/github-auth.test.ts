import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET as start } from "./route";
import { GET as callback } from "./callback/route";

const jar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { value: jar.get(name) } : undefined),
  }),
}));

const ORIGIN = "https://loudship.test";
const get = (path: string) => new Request(`${ORIGIN}${path}`);
const location = (res: Response) => new URL(res.headers.get("location")!);

beforeEach(() => {
  jar.clear();
  vi.stubEnv("APP_URL", ORIGIN);
  vi.stubEnv("GITHUB_CLIENT_ID", "test-id");
  vi.stubEnv("GITHUB_CLIENT_SECRET", "test-secret");
  vi.stubEnv("GITHUB_REDIRECT_URI", "");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("starting GitHub sign-in", () => {
  it("sends the visitor to GitHub with our callback and a state cookie", async () => {
    const res = await start(get("/api/auth/github"));
    const to = location(res);
    const state = to.searchParams.get("state");

    expect(to.origin + to.pathname).toBe("https://github.com/login/oauth/authorize");
    expect(to.searchParams.get("redirect_uri")).toBe(`${ORIGIN}/api/auth/github/callback`);
    expect(to.searchParams.has("scope")).toBe(false);
    expect(state).toBeTruthy();
    expect(res.headers.get("set-cookie")).toContain(`ls_state_gh=${state}`);
  });

  it("explains itself when GitHub is not set up", async () => {
    vi.stubEnv("GITHUB_CLIENT_ID", "");
    const res = await start(get("/api/auth/github"));
    expect(location(res).searchParams.get("error")).toBe("github_not_configured");
    expect(location(res).pathname).toBe("/app");
  });
});

describe("coming back from GitHub", () => {
  it("rejects a state that does not match the cookie, without calling GitHub", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    jar.set("ls_state_gh", "expected");

    const res = await callback(get("/api/auth/github/callback?code=abc&state=forged"));

    expect(location(res).searchParams.get("error")).toBe("github_state");
    expect(location(res).pathname).toBe("/app");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("stores the token in a secure cookie that page scripts cannot read", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(Response.json({ access_token: "test-token", expires_in: 28800 }))
        .mockResolvedValueOnce(Response.json({ login: "dev", name: "Dev", avatar_url: "" })),
    );
    jar.set("ls_state_gh", "expected");

    const res = await callback(get("/api/auth/github/callback?code=abc&state=expected"));
    const token = res.headers.getSetCookie().find((c) => c.startsWith("ls_gh_app_token="));

    expect(location(res).searchParams.get("connected")).toBe("github");
    expect(location(res).pathname).toBe("/app");
    expect(token).toContain("test-token");
    expect(token).toMatch(/httponly/i);
    expect(token).toMatch(/secure/i);
    expect(token).toMatch(/max-age=28800/i);
  });

  it("reports a refused code and sets no token", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(Response.json({ error: "bad_code" })));
    jar.set("ls_state_gh", "expected");

    const res = await callback(get("/api/auth/github/callback?code=abc&state=expected"));

    expect(location(res).searchParams.get("error")).toBe("github_token");
    expect(res.headers.get("set-cookie") ?? "").not.toContain("ls_gh_app_token");
  });
});
