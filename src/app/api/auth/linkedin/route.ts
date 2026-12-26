import { NextResponse } from "next/server";
import { COOKIES, SCOPES, callbackUrl, env, isConfigured, randomState, setCookie } from "@/lib/oauth";

export const runtime = "nodejs";

export async function GET(req: Request) {
  if (!isConfigured().linkedin) {
    return NextResponse.redirect(new URL("/app?error=linkedin_not_configured", req.url));
  }

  const state = randomState();
  const params = new URLSearchParams({
    response_type: "code",
    client_id: env().linkedinClientId,
    redirect_uri: callbackUrl(req, "linkedin"),
    scope: SCOPES.linkedin,
    state,
  });

  const res = NextResponse.redirect(
    `https://www.linkedin.com/oauth/v2/authorization?${params}`,
  );
  setCookie(res, req, COOKIES.stateLinkedin, state, { maxAge: 600 });
  return res;
}
