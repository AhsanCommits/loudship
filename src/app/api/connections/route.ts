import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { COOKIES, env, isConfigured, sampleData } from "@/lib/oauth";
import { githubUserCookie, linkedinProfileCookie, readCookie } from "@/lib/schemas";
import type { Connections } from "@/lib/types";

export const runtime = "nodejs";

export async function GET() {
  const c = await cookies();

  const result: Connections = {
    github: { connected: false },
    linkedin: { connected: false },
    configured: isConfigured(),
  };

  const ghToken = c.get(COOKIES.ghToken)?.value;
  const ghUser = c.get(COOKIES.ghUser)?.value;
  if (ghToken && ghUser) {
    result.github = { connected: true, ...readCookie(githubUserCookie, ghUser) };
  }

  const liToken = c.get(COOKIES.liToken)?.value;
  const liProfile = c.get(COOKIES.liProfile)?.value;
  if (liToken && liProfile) {
    result.linkedin = { connected: true, ...readCookie(linkedinProfileCookie, liProfile) };
  }

  const slug = env().githubAppSlug;
  if (slug) result.github.installUrl = `https://github.com/apps/${slug}/installations/new`;

  if (sampleData()) {
    result.github = { connected: true, login: "sample-dev", name: "Sample Developer" };
    result.configured.github = true;
  }

  return NextResponse.json(result);
}
