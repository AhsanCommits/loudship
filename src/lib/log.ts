/**
 * One JSON object per line, so a log tool can filter by event.
 * Never pass tokens, names, repo names, titles or raw errors: logs outlive the request.
 */
export function log(
  level: "info" | "warn" | "error",
  event: string,
  fields: Record<string, string | number | boolean | undefined> = {},
) {
  console[level](JSON.stringify({ time: new Date().toISOString(), level, event, ...fields }));
}

/** What went wrong, without the message, which can name a private repo. */
export function errorKind(e: unknown): string {
  if (e instanceof HttpError) return `http_${e.status}`;
  return e instanceof Error ? e.name : "unknown";
}

export class HttpError extends Error {
  constructor(readonly status: number) {
    super(`HTTP ${status}`);
    this.name = "HttpError";
  }
}
