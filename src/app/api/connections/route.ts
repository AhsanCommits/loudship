import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { COOKIES, env, isConfigured } from "@/lib/oauth";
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
    try {
      const u = JSON.parse(ghUser);
      result.github = { connected: true, login: u.login, name: u.name, avatarUrl: u.avatarUrl };
    } catch {
      result.github = { connected: true };
    }
  }

  const liToken = c.get(COOKIES.liToken)?.value;
  const liProfile = c.get(COOKIES.liProfile)?.value;
  if (liToken && liProfile) {
    try {
      const p = JSON.parse(liProfile);
      result.linkedin = {
        connected: true,
        name: p.name,
        email: p.email,
        pictureUrl: p.pictureUrl,
      };
    } catch {
      result.linkedin = { connected: true };
    }
  }

  const slug = env().githubAppSlug;
  if (slug) result.github.installUrl = `https://github.com/apps/${slug}/installations/new`;

  return NextResponse.json(result);
}
