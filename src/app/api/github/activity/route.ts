import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getActivity } from "@/lib/github";
import { errorKind, log } from "@/lib/log";
import { COOKIES } from "@/lib/oauth";

export const runtime = "nodejs";

export async function GET() {
  const c = await cookies();
  const token = c.get(COOKIES.ghToken)?.value;
  if (!token) {
    return NextResponse.json({ error: "not_connected" }, { status: 401 });
  }

  const started = Date.now();
  try {
    const items = await getActivity(token);
    log("info", "github_activity", { items: items.length, ms: Date.now() - started });
    return NextResponse.json({ items });
  } catch (e) {
    log("error", "github_activity_failed", { reason: errorKind(e), ms: Date.now() - started });
    return NextResponse.json(
      { error: "github_error", message: "Couldn't load your GitHub activity. Please reconnect." },
      { status: 502 },
    );
  }
}
