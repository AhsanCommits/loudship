import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getActivity } from "@/lib/github";
import { COOKIES } from "@/lib/oauth";

export const runtime = "nodejs";

export async function GET() {
  const c = await cookies();
  const token = c.get(COOKIES.ghToken)?.value;
  if (!token) {
    return NextResponse.json({ error: "not_connected" }, { status: 401 });
  }

  try {
    const items = await getActivity(token);
    return NextResponse.json({ items });
  } catch (e) {
    // Log detail server-side; return a generic message rather than reflecting
    // the raw upstream error (which can leak internal request shapes) to the client.
    console.error("github activity error:", e);
    return NextResponse.json(
      { error: "github_error", message: "Couldn't load your GitHub activity. Please reconnect." },
      { status: 502 },
    );
  }
}
