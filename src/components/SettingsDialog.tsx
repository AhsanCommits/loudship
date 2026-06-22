"use client";

import { useState } from "react";
import {
  Check,
  Eye,
  EyeOff,
  Github,
  KeyRound,
  Linkedin,
  Plug,
  ShieldCheck,
  Unplug,
} from "lucide-react";
import { Modal } from "./Modal";
import { Avatar } from "./Avatar";
import { Button, buttonVariants } from "./ui/button";
import { cn } from "@/lib/cn";
import { MODELS, defaultModel, keyHint } from "@/lib/llm";
import type { Connections, Provider, Settings } from "@/lib/types";

export function SettingsDialog({
  open,
  onClose,
  settings,
  updateSettings,
  connections,
  onRefreshConnections,
}: {
  open: boolean;
  onClose: () => void;
  settings: Settings;
  updateSettings: (patch: Partial<Settings>) => void;
  connections: Connections | null;
  onRefreshConnections: () => void;
}) {
  const [showKey, setShowKey] = useState(false);

  const setProvider = (provider: Provider) => {
    if (provider === settings.provider) return;
    updateSettings({ provider, model: defaultModel(provider) });
  };

  const disconnect = async (provider: "github" | "linkedin") => {
    await fetch("/api/auth/disconnect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider }),
    });
    onRefreshConnections();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Settings"
      subtitle="Your AI key and your connected accounts."
    >
      <div className="space-y-7">
        {/* AI provider + key */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-signal" />
            <h3 className="text-sm font-semibold">AI provider &amp; key</h3>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(["anthropic", "openai"] as Provider[]).map((p) => (
              <button
                key={p}
                onClick={() => setProvider(p)}
                className={cn(
                  "cursor-pointer rounded-xl border px-3 py-2.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/60",
                  settings.provider === p
                    ? "border-signal/50 bg-signal-soft text-foreground"
                    : "border-line bg-surface/60 text-muted hover:border-line hover:text-foreground",
                )}
              >
                <span className="block font-medium capitalize">
                  {p === "anthropic" ? "Anthropic" : "OpenAI"}
                </span>
                <span className="text-xs text-faint">
                  {p === "anthropic" ? "Claude" : "GPT"}
                </span>
              </button>
            ))}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="settings-model" className="label">Model</label>
            <select
              id="settings-model"
              value={settings.model}
              onChange={(e) => updateSettings({ model: e.target.value })}
              className="h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm focus-visible:border-signal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/60"
            >
              {MODELS[settings.provider].map((m) => (
                <option key={m.id} value={m.id} className="bg-surface">
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="settings-apikey" className="label">API key</label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  id="settings-apikey"
                  type={showKey ? "text" : "password"}
                  value={settings.keys[settings.provider]}
                  onChange={(e) =>
                    updateSettings({
                      keys: { ...settings.keys, [settings.provider]: e.target.value },
                    })
                  }
                  placeholder={keyHint(settings.provider)}
                  spellCheck={false}
                  autoComplete="off"
                  className="h-10 w-full rounded-xl border border-line bg-surface px-3 pr-10 font-mono text-sm focus-visible:border-signal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/60"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded text-faint transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/60"
                  aria-label={showKey ? "Hide key" : "Show key"}
                >
                  {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {settings.keys[settings.provider] && (
                <Button
                  variant="ghost"
                  size="md"
                  onClick={() =>
                    updateSettings({ keys: { ...settings.keys, [settings.provider]: "" } })
                  }
                >
                  Clear
                </Button>
              )}
            </div>
            <p className="flex items-start gap-1.5 text-xs text-faint">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal" />
              <span>
                It&apos;s stored only in this browser (localStorage) and sent straight to{" "}
                {settings.provider === "anthropic" ? "Anthropic" : "OpenAI"}{" "}
                from your device. Loudship&apos;s server never sees it.
              </span>
            </p>
          </div>
        </section>

        {/* Connections */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Plug className="h-4 w-4 text-signal" />
            <h3 className="text-sm font-semibold">Connected accounts</h3>
          </div>

          <ConnectionRow
            provider="github"
            icon={<Github className="h-4 w-4" />}
            title="GitHub"
            description="Pull your merged PRs, releases, projects & commits."
            configured={connections?.configured.github ?? false}
            connected={connections?.github.connected ?? false}
            label={connections?.github.login}
            seed={connections?.github.login ?? "github"}
            onDisconnect={() => disconnect("github")}
          />

          <ConnectionRow
            provider="linkedin"
            icon={<Linkedin className="h-4 w-4" />}
            title="LinkedIn"
            description="Read your profile to personalize posts. Drafts only, no auto-posting."
            configured={connections?.configured.linkedin ?? false}
            connected={connections?.linkedin.connected ?? false}
            label={connections?.linkedin.name}
            seed={connections?.linkedin.name ?? "linkedin"}
            onDisconnect={() => disconnect("linkedin")}
          />
        </section>
      </div>
    </Modal>
  );
}

function ConnectionRow({
  provider,
  icon,
  title,
  description,
  configured,
  connected,
  label,
  seed,
  onDisconnect,
}: {
  provider: "github" | "linkedin";
  icon: React.ReactNode;
  title: string;
  description: string;
  configured: boolean;
  connected: boolean;
  label?: string;
  seed: string;
  onDisconnect: () => void;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line bg-surface/50 p-3">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-surface-2 text-muted">
        {connected ? <Avatar seed={seed} label={label} size={36} /> : icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-sm font-medium">
          {title}
          {connected && (
            <span className="inline-flex items-center gap-1 text-xs text-teal">
              <Check className="h-3 w-3" /> {label ?? "connected"}
            </span>
          )}
        </p>
        <p className="truncate text-xs text-faint">{description}</p>
      </div>
      {connected ? (
        <Button variant="danger" size="sm" onClick={onDisconnect}>
          <Unplug className="h-3.5 w-3.5" /> Disconnect
        </Button>
      ) : configured ? (
        <a href={`/api/auth/${provider}`} className={cn(buttonVariants({ variant: "subtle", size: "sm" }))}>
          <Plug className="h-3.5 w-3.5" /> Connect
        </a>
      ) : (
        <span className="text-right text-xs text-faint">
          Not set up
          <br />
          <span className="text-[0.65rem]">see README</span>
        </span>
      )}
    </div>
  );
}
