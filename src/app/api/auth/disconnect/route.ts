import { NextResponse } from "next/server";
import { COOKIES, clearCookie } from "@/lib/oauth";
import { disconnectBody } from "@/lib/schemas";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = disconnectBody.safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const { provider } = body.data;

  const res = NextResponse.json({ ok: true });
  if (provider === "github") {
    clearCookie(res, COOKIES.ghToken);
    clearCookie(res, COOKIES.ghUser);
  } else {
    clearCookie(res, COOKIES.liToken);
    clearCookie(res, COOKIES.liProfile);
  }
  return res;
}
