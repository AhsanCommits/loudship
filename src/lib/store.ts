"use client";

import { useCallback, useEffect, useState } from "react";
import { defaultModel } from "./llm";
import type { GenerationOptions, Settings } from "./types";

/** Generic localStorage-backed state. SSR-safe (reads after mount). */
function useLocalStorage<T>(key: string, initial: T, migrate?: (value: T, raw: unknown) => T) {
  const [value, setValue] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        const merged = { ...initial, ...parsed } as T;
        // Hydrate from localStorage after mount (SSR-safe) — a legitimate
        // read-from-external-system effect; runs once per key, not a cascade.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setValue(migrate ? migrate(merged, parsed) : merged);
      }
    } catch {
      /* ignore corrupt storage */
    }
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const update = useCallback(
    (patch: Partial<T>) => {
      setValue((prev) => {
        const next = { ...prev, ...patch };
        try {
          window.localStorage.setItem(key, JSON.stringify(next));
        } catch {
          /* storage full / blocked */
        }
        return next;
      });
    },
    [key],
  );

  return { value, update, loaded };
}

const DEFAULT_SETTINGS: Settings = {
  provider: "anthropic",
  model: defaultModel("anthropic"),
  keys: { anthropic: "", openai: "" },
};

export function useSettings() {
  return useLocalStorage<Settings>("loudship.settings", DEFAULT_SETTINGS, (value, raw) => {
    // Migrate the old single-key shape ({ apiKey }) to per-provider keys so a
    // key entered before this change isn't lost.
    const legacy = (raw as { apiKey?: unknown }).apiKey;
    if (typeof legacy === "string" && legacy && !value.keys[value.provider]) {
      return {
        provider: value.provider,
        model: value.model,
        keys: { ...value.keys, [value.provider]: legacy },
      };
    }
    return value;
  });
}

const DEFAULT_OPTIONS: GenerationOptions = {
  tone: "professional",
  length: "medium",
  creatorStyleId: "default",
  humble: true,
  emoji: false,
  hashtags: true,
};

export function useGenerationOptions() {
  return useLocalStorage<GenerationOptions>("loudship.options", DEFAULT_OPTIONS);
}
