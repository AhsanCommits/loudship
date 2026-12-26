import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { errorKind, log } from "@/lib/log";
import { COOKIES, callbackUrl, clearCookie, env, setCookie } from "@/lib/oauth";
import { linkedinUser, tokenReply } from "@/lib/schemas";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  const c = await cookies();
  const savedState = c.get(COOKIES.stateLinkedin)?.value;

  const fail = (reason: string, cause?: string) => {
    log("warn", "sign_in_failed", { reason, cause });
    return NextResponse.redirect(new URL(`/app?error=${reason}`, req.url));
  };

  if (!code || !state || state !== savedState) return fail("linkedin_state");

  try {
    const tokenRes = await fetch("https://www.linkedin.com/oauth/v2/accessToken", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: callbackUrl(req, "linkedin"),
        client_id: env().linkedinClientId,
        client_secret: env().linkedinClientSecret,
      }),
    });
    const tokenJson = tokenReply.parse(await tokenRes.json());
    const accessToken = tokenJson.access_token;
    if (!accessToken) return fail("linkedin_token");

    // OpenID Connect userinfo — gives name / email / picture without extra approval.
    const infoRes = await fetch("https://api.linkedin.com/v2/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
    const info = linkedinUser.parse(await infoRes.json());

    const res = NextResponse.redirect(new URL("/app?connected=linkedin", req.url));
    setCookie(res, req, COOKIES.liToken, accessToken);
    setCookie(
      res,
      req,
      COOKIES.liProfile,
      JSON.stringify({ name: info.name, email: info.email, pictureUrl: info.picture }),
    );
    clearCookie(res, COOKIES.stateLinkedin);
    return res;
  } catch (e) {
    return fail("linkedin_exchange", errorKind(e));
  }
}
