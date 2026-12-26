import { NextResponse } from "next/server";
import { COOKIES, callbackUrl, env, isConfigured, randomState, setCookie } from "@/lib/oauth";

export const runtime = "nodejs";

export async function GET(req: Request) {
  if (!isConfigured().github) {
    return NextResponse.redirect(new URL("/app?error=github_not_configured", req.url));
  }

  const state = randomState();
  // No `scope`: a GitHub App's access is fixed by its read-only permissions.
  const params = new URLSearchParams({
    client_id: env().githubClientId,
    redirect_uri: callbackUrl(req, "github"),
    state,
    allow_signup: "false",
  });

  const res = NextResponse.redirect(`https://github.com/login/oauth/authorize?${params}`);
  setCookie(res, req, COOKIES.stateGithub, state, { maxAge: 600 });
  return res;
}
