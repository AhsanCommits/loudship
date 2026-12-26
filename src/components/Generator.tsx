"use client";

import { useState } from "react";
import { ArrowLeft, KeyRound, Loader2, Sparkles, TriangleAlert, Wand2 } from "lucide-react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { StylePicker } from "./StylePicker";
import { DraftCard } from "./DraftCard";
import { cn } from "@/lib/cn";
import { generatePosts } from "@/lib/llm";
import { buildPrompt } from "@/lib/prompt";
import type { GenerationOptions, Length, Settings, Tone, WorkItem } from "@/lib/types";

function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; hint?: string }[];
}) {
  return (
    <div className="flex bg-background">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "cursor-pointer grow px-2 py-2.5 text-center text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.98]",
            value === o.value
              ? "bg-foreground text-white"
              : "text-foreground hover:bg-surface-2",
          )}
        >
          <span className="block">{o.label}</span>
          {o.hint && <span className="block text-xs font-normal">{o.hint}</span>}
        </button>
      ))}
    </div>
  );
}

function Toggle({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "cursor-pointer px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.98]",
        active
          ? "bg-pick text-foreground"
          : "bg-background text-foreground hover:bg-surface-2",
      )}
    >
      {children}
    </button>
  );
}

function friendlyError(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e);
  if (/401|authentication|invalid x-api-key|incorrect api key/i.test(msg))
    return "Your API key was rejected. Double-check it in Settings.";
  // Check billing/quota BEFORE the generic 429 branch: OpenAI returns HTTP 429
  // for out-of-credit errors too, where "wait and retry" would be wrong advice.
  if (/insufficient|quota|billing|credit/i.test(msg))
    return "The provider reported a billing or quota issue. Check your plan and credits.";
  if (/429|rate.?limit/i.test(msg)) return "Rate limited by the provider. Wait a moment and retry.";
  return `Generation failed: ${msg}`;
}

export function Generator({
  selectedItem,
  settings,
  options,
  updateOptions,
  linkedInName,
  hasKey,
  onOpenSettings,
}: {
  selectedItem: WorkItem | null;
  settings: Settings;
  options: GenerationOptions;
  updateOptions: (patch: Partial<GenerationOptions>) => void;
  linkedInName?: string;
  hasKey: boolean;
  onOpenSettings: () => void;
}) {
  const [drafts, setDrafts] = useState<string[]>([]);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = async () => {
    if (!selectedItem || !hasKey) return;
    setGenerating(true);
    setError(null);
    setDrafts([]);
    try {
      const { system, user } = buildPrompt(selectedItem, options, linkedInName);
      const posts = await generatePosts({
        provider: settings.provider,
        apiKey: settings.keys[settings.provider],
        model: settings.model,
        system,
        user,
      });
      setDrafts(posts);
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Selected work */}
      <Card className="p-4">
        <p className="label mb-1">Composing about</p>
        {selectedItem ? (
          <div>
            <p className="text-sm font-medium">{selectedItem.title}</p>
            <p className="mt-0.5 text-xs text-faint">
              {selectedItem.repo}
              {selectedItem.meta ? ` · ${selectedItem.meta}` : ""}
            </p>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-sm text-faint">
            <ArrowLeft className="h-4 w-4 shrink-0 text-accent" />
            <span>Pick something you shipped, and Loudship drafts three posts about it.</span>
          </div>
        )}
      </Card>

      {/* Options */}
      <Card className="space-y-4 p-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <p className="label">Tone</p>
            <Segmented<Tone>
              value={options.tone}
              onChange={(v) => updateOptions({ tone: v })}
              options={[
                { value: "professional", label: "Professional" },
                { value: "casual", label: "Casual" },
                { value: "storyteller", label: "Story" },
              ]}
            />
          </div>
          <div className="space-y-1.5">
            <p className="label">Length</p>
            <Segmented<Length>
              value={options.length}
              onChange={(v) => updateOptions({ length: v })}
              options={[
                { value: "short", label: "Short", hint: "hook" },
                { value: "medium", label: "Medium" },
                { value: "long", label: "Long" },
              ]}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="label">Writing style</p>
          <StylePicker
            value={options.styleId}
            onChange={(id) => updateOptions({ styleId: id })}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Toggle active={options.humble} onClick={() => updateOptions({ humble: !options.humble })}>
            Humble mode
          </Toggle>
          <Toggle active={options.emoji} onClick={() => updateOptions({ emoji: !options.emoji })}>
            Emoji
          </Toggle>
          <Toggle
            active={options.hashtags}
            onClick={() => updateOptions({ hashtags: !options.hashtags })}
          >
            Hashtags
          </Toggle>
        </div>
      </Card>

      {/* Generate */}
      <div className="space-y-2">
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          disabled={!selectedItem || !hasKey || generating}
          onClick={generate}
        >
          {generating ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" /> Writing 3 drafts…
            </>
          ) : (
            <>
              <Wand2 className="h-5 w-5" /> Generate 3 posts
            </>
          )}
        </Button>

        {!hasKey && (
          <button
            onClick={onOpenSettings}
            className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded text-sm font-semibold text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <KeyRound className="h-3.5 w-3.5" /> Add your API key in Settings to generate
          </button>
        )}
      </div>

      {error && (
        <div className="flex items-start gap-2 bg-danger-soft p-3 text-sm">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
          <span className="text-muted">{error}</span>
        </div>
      )}

      {/* Skeletons while the model writes */}
      {generating && drafts.length === 0 && (
        <div className="space-y-3 pt-1" aria-hidden>
          {[0, 1, 2].map((i) => (
            <div key={i} className="overflow-hidden bg-surface">
              <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
                <span className="label text-faint/70">Draft {i + 1}</span>
                <span className="h-3 w-12 rounded bg-surface-2" />
              </div>
              <div className="space-y-2 px-4 py-4">
                <span className="block h-3 w-[92%] animate-pulse rounded bg-surface-2" />
                <span className="block h-3 w-[78%] animate-pulse rounded bg-surface-2" />
                <span className="block h-3 w-[85%] animate-pulse rounded bg-surface-2" />
                <span className="block h-3 w-[55%] animate-pulse rounded bg-surface-2" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Drafts */}
      {drafts.length > 0 && (
        <div className="space-y-3 pt-1">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-accent" />
            <Badge tone="pick">{drafts.length} drafts ready</Badge>
          </div>
          {drafts.map((d, i) => (
            <DraftCard key={i} text={d} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
