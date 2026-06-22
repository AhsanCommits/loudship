import { NextResponse } from "next/server";
import { COOKIES, clearCookie } from "@/lib/oauth";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let provider = "";
  try {
    provider = (await req.json())?.provider ?? "";
  } catch {
    /* no body */
  }

  const res = NextResponse.json({ ok: true });
  if (provider === "github") {
    clearCookie(res, COOKIES.ghToken);
    clearCookie(res, COOKIES.ghUser);
  } else if (provider === "linkedin") {
    clearCookie(res, COOKIES.liToken);
    clearCookie(res, COOKIES.liProfile);
  }
  return res;
}
