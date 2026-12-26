import Link from "next/link";
import { Github, Linkedin, Settings as SettingsIcon } from "lucide-react";
import { Logo } from "./Logo";
import { Avatar } from "./Avatar";
import { Button } from "./ui/button";
import { cn } from "@/lib/cn";
import type { Connections } from "@/lib/types";

function Chip({
  icon,
  connected,
  label,
  avatarSeed,
}: {
  icon: React.ReactNode;
  connected?: boolean;
  label: string;
  avatarSeed?: string;
}) {
  return (
    <span
      className={cn(
        "hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs sm:inline-flex",
        connected
          ? "border-teal/25 bg-teal-soft text-foreground"
          : "border-line bg-surface/60 text-faint",
      )}
      title={connected ? `Connected: ${label}` : `${label} not connected`}
    >
      {connected && avatarSeed ? (
        <Avatar seed={avatarSeed} label={label} size={16} />
      ) : (
        <span className={connected ? "text-teal" : "text-faint"}>{icon}</span>
      )}
      <span className="max-w-[8rem] truncate">{label}</span>
    </span>
  );
}

export function Header({
  connections,
  hasKey,
  onOpenSettings,
}: {
  connections: Connections | null;
  hasKey: boolean;
  onOpenSettings: () => void;
}) {
  const gh = connections?.github;
  const li = connections?.linkedin;
  const liName = li?.name?.split(" ")[0];

  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" aria-label="Loudship home" className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/60">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          <Chip
            icon={<Github className="h-3.5 w-3.5" />}
            connected={gh?.connected}
            label={gh?.connected ? gh.login ?? "GitHub" : "GitHub"}
            avatarSeed={gh?.login ?? "github"}
          />
          <Chip
            icon={<Linkedin className="h-3.5 w-3.5" />}
            connected={li?.connected}
            label={li?.connected ? liName ?? "LinkedIn" : "LinkedIn"}
            avatarSeed={li?.name ?? "linkedin"}
          />
          <Button variant="outline" size="md" onClick={onOpenSettings}>
            <span className="relative">
              <SettingsIcon className="h-4 w-4" />
              <span
                className={cn(
                  "absolute -right-1 -top-1 h-2 w-2 rounded-full ring-2 ring-surface",
                  hasKey ? "bg-teal" : "bg-signal",
                )}
              />
            </span>
            <span className="hidden sm:inline">Settings</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
