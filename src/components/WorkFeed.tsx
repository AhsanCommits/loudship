import {
  FolderGit2,
  GitCommitHorizontal,
  GitPullRequest,
  Github,
  Rocket,
  TriangleAlert,
} from "lucide-react";
import { buttonVariants } from "./ui/button";
import { Badge } from "./ui/badge";
import { cn } from "@/lib/cn";
import type { WorkItem, WorkItemType } from "@/lib/types";

const TYPE_META: Record<WorkItemType, { icon: React.ReactNode; label: string }> = {
  pr: { icon: <GitPullRequest className="h-4 w-4" />, label: "Merged PR" },
  release: { icon: <Rocket className="h-4 w-4" />, label: "Release" },
  repo: { icon: <FolderGit2 className="h-4 w-4" />, label: "Project" },
  commits: { icon: <GitCommitHorizontal className="h-4 w-4" />, label: "Commits" },
};

function timeAgo(iso: string): string {
  const d = new Date(iso).getTime();
  if (Number.isNaN(d)) return "";
  const s = Math.floor((Date.now() - d) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

export function WorkFeed({
  items,
  loading,
  error,
  connected,
  configured,
  installUrl,
  selectedId,
  onSelect,
}: {
  items: WorkItem[];
  loading: boolean;
  error: string | null;
  connected: boolean;
  configured: boolean;
  installUrl?: string;
  selectedId: string | null;
  onSelect: (item: WorkItem) => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="label">From your GitHub</p>
          <h2 className="text-base font-semibold">Your shipped work</h2>
        </div>
        {connected && items.length > 0 && (
          <Badge tone="neutral">{items.length} items</Badge>
        )}
      </div>

      <div className="scroll-thin -mr-1 flex-1 space-y-2 overflow-y-auto pr-1">
        {!connected ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line bg-surface/40 px-6 py-10 text-center">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-surface-2 text-muted">
              <Github className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium">Connect GitHub to pull your work</p>
              <p className="mx-auto mt-1 max-w-xs text-xs text-faint">
                Loudship reads your merged PRs, releases, new projects, and recent commits, then
                turns them into posts.
              </p>
            </div>
            {configured ? (
              <a
                href="/api/auth/github"
                className={cn(buttonVariants({ variant: "signal", size: "md" }), "mt-1")}
              >
                <Github className="h-4 w-4" /> Connect GitHub
              </a>
            ) : (
              <p className="mt-1 text-xs text-faint">
                GitHub isn&apos;t set up yet. Add your client ID and secret (see the README).
              </p>
            )}
          </div>
        ) : loading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-[68px] animate-pulse rounded-xl border border-line bg-surface/50" />
            ))}
          </div>
        ) : error ? (
          <div className="flex items-start gap-2 rounded-xl border border-signal-2/30 bg-signal-soft/40 p-4 text-sm">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-signal-2" />
            <span className="text-muted">Couldn&apos;t load activity: {error}</span>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-surface/40 px-6 py-10 text-center text-sm text-faint">
            No recent activity found. Merge a PR or ship a release, then refresh.
          </div>
        ) : (
          items.map((item) => {
            const meta = TYPE_META[item.type];
            const selected = item.id === selectedId;
            return (
              <button
                key={item.id}
                onClick={() => onSelect(item)}
                className={cn(
                  "group w-full cursor-pointer rounded-xl border p-3 text-left transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/60",
                  selected
                    ? "border-signal/50 bg-signal-soft/60"
                    : "border-line bg-surface/50 hover:border-line hover:bg-surface-2",
                )}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "grid h-7 w-7 shrink-0 place-items-center rounded-lg",
                      selected ? "bg-signal/20 text-signal" : "bg-surface-2 text-muted",
                    )}
                  >
                    {meta.icon}
                  </span>
                  <Badge tone={selected ? "signal" : "neutral"}>{meta.label}</Badge>
                  <span className="ml-auto text-xs text-faint">{timeAgo(item.date)}</span>
                </div>
                <p className="mt-2 line-clamp-1 text-sm font-medium">{item.title}</p>
                <p className="mt-0.5 line-clamp-1 text-xs text-faint">
                  {item.repo}
                  {item.meta ? ` · ${item.meta}` : ""}
                </p>
              </button>
            );
          })
        )}
      </div>

      {connected && installUrl && (
        <p className="mt-3 text-xs text-faint">
          Missing private work?{" "}
          <a
            href={installUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded text-muted underline underline-offset-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/60"
          >
            Choose repos on GitHub
          </a>{" "}
          (read-only), then refresh.
        </p>
      )}
    </div>
  );
}
