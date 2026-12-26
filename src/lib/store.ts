"use client";

import { useCallback, useEffect, useState } from "react";
import type { z } from "zod";
import { savedOptions, savedSettings } from "./saved";
import type { GenerationOptions, Settings } from "./types";

/** Generic localStorage-backed state. SSR-safe (reads after mount). */
function useLocalStorage<T>(key: string, schema: z.ZodType<T>) {
  const [value, setValue] = useState<T>(() => schema.parse({}));
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        // Hydrate from localStorage after mount (SSR-safe) — a legitimate
        // read-from-external-system effect; runs once per key, not a cascade.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setValue(schema.parse(JSON.parse(raw)));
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

export function useSettings() {
  return useLocalStorage<Settings>("loudship.settings", savedSettings);
}

export function useGenerationOptions() {
  return useLocalStorage<GenerationOptions>("loudship.options", savedOptions);
}
