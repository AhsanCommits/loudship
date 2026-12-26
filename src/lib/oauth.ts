import type { NextResponse } from "next/server";

/**
 * Hand-rolled OAuth helpers for the GitHub + LinkedIn connectors.
 *
 * Single-user local design: tokens live in httpOnly cookies on the user's own
 * machine. (For multi-user SaaS later, swap this layer for Auth.js + a DB; the
 * rest of the app talks to /api routes and won't need to change.)
 */

export const COOKIES = {
  // Renamed when the GitHub App replaced the OAuth app, so old write-capable tokens go unused.
  ghToken: "ls_gh_app_token",
  ghUser: "ls_gh_user",
  liToken: "ls_li_token",
  liProfile: "ls_li_profile",
  stateGithub: "ls_state_gh",
  stateLinkedin: "ls_state_li",
} as const;

export const SCOPES = {
  linkedin: "openid profile email",
} as const;

export function env() {
  return {
    githubClientId: process.env.GITHUB_CLIENT_ID ?? "",
    githubClientSecret: process.env.GITHUB_CLIENT_SECRET ?? "",
    githubAppSlug: process.env.GITHUB_APP_SLUG ?? "",
    linkedinClientId: process.env.LINKEDIN_CLIENT_ID ?? "",
    linkedinClientSecret: process.env.LINKEDIN_CLIENT_SECRET ?? "",
  };
}

export function isConfigured() {
  const e = env();
  return {
    github: Boolean(e.githubClientId && e.githubClientSecret),
    linkedin: Boolean(e.linkedinClientId && e.linkedinClientSecret),
  };
}

/** Show invented work instead of asking GitHub, so the app runs with no setup. */
export function sampleData() {
  return process.env.SAMPLE_DATA === "1";
}

/**
 * Resolve the app's public origin (scheme + host) so OAuth redirect URIs are
 * correct in every environment. Priority, highest first:
 *   1. APP_URL / NEXT_PUBLIC_APP_URL  — set this when you deploy (most reliable).
 *   2. VERCEL_PROJECT_PRODUCTION_URL  — Vercel's stable production domain (auto).
 *   3. x-forwarded-* headers          — behind a reverse proxy / CDN.
 *   4. the incoming request URL       — localhost dev.
 */
export function appOrigin(req: Request): string {
  const explicit = process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL;
  if (explicit) return explicit.replace(/\/+$/, "");

  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel.replace(/\/+$/, "")}`;

  const proto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const host =
    req.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ?? req.headers.get("host")?.trim();
  if (host) return `${proto || "https"}://${host}`;

  return new URL(req.url).origin;
}

/** The OAuth callback URL for a provider. */
export function callbackUrl(req: Request, provider: "github" | "linkedin") {
  // A per-provider full URL still wins, for exact control.
  const override =
    provider === "github"
      ? process.env.GITHUB_REDIRECT_URI
      : process.env.LINKEDIN_REDIRECT_URI;
  if (override) return override;
  return `${appOrigin(req)}/api/auth/${provider}/callback`;
}

export function isSecure(req: Request) {
  // Behind a TLS-terminating proxy the request URL is http://; trust the
  // forwarded protocol (and the resolved origin) so token cookies still get
  // the Secure flag in prod, while staying off for plain http://localhost.
  const forwardedProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  if (forwardedProto) return forwardedProto === "https";
  return appOrigin(req).startsWith("https://");
}

interface CookieOpts {
  maxAge?: number;
  httpOnly?: boolean;
}

export function setCookie(
  res: NextResponse,
  req: Request,
  name: string,
  value: string,
  opts: CookieOpts = {},
) {
  res.cookies.set(name, value, {
    httpOnly: opts.httpOnly ?? true,
    secure: isSecure(req),
    sameSite: "lax",
    path: "/",
    maxAge: opts.maxAge ?? 60 * 60 * 24 * 30, // 30 days
  });
}

export function clearCookie(res: NextResponse, name: string) {
  res.cookies.set(name, "", { path: "/", maxAge: 0 });
}

export function randomState(): string {
  return crypto.randomUUID().replace(/-/g, "");
}
