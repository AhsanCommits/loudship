import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getUser } from "@/lib/github";
import {
  COOKIES,
  callbackUrl,
  clearCookie,
  env,
  setCookie,
} from "@/lib/oauth";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  const c = await cookies();
  const savedState = c.get(COOKIES.stateGithub)?.value;

  const fail = (reason: string) =>
    NextResponse.redirect(new URL(`/app?error=${reason}`, req.url));

  if (!code || !state || state !== savedState) return fail("github_state");

  try {
    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: env().githubClientId,
        client_secret: env().githubClientSecret,
        code,
        redirect_uri: callbackUrl(req, "github"),
      }),
    });
    const tokenJson = (await tokenRes.json()) as { access_token?: string; expires_in?: number };
    const accessToken = tokenJson.access_token;
    if (!accessToken) return fail("github_token");

    const user = await getUser(accessToken);

    const res = NextResponse.redirect(new URL("/app?connected=github", req.url));
    // shortcut: no refresh token, so people reconnect (one click) when GitHub's 8 hours are up;
    // store the refresh token if that proves annoying.
    const maxAge = tokenJson.expires_in;
    setCookie(res, req, COOKIES.ghToken, accessToken, { maxAge });
    setCookie(
      res,
      req,
      COOKIES.ghUser,
      JSON.stringify({ login: user.login, name: user.name, avatarUrl: user.avatar_url }),
      { httpOnly: false, maxAge },
    );
    clearCookie(res, COOKIES.stateGithub);
    return res;
  } catch {
    return fail("github_exchange");
  }
}
