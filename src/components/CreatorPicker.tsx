import { Check } from "lucide-react";
import { Avatar } from "./Avatar";
import { cn } from "@/lib/cn";
import { AFFILIATION_NOTE, CREATOR_STYLES } from "@/lib/creators";

export function CreatorPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {CREATOR_STYLES.map((c) => {
          const selected = c.id === value;
          return (
            <button
              key={c.id}
              onClick={() => onChange(c.id)}
              title={c.blurb}
              className={cn(
                "relative flex cursor-pointer flex-col gap-2 rounded-xl border p-3 text-left transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/60",
                selected
                  ? "border-signal/50 bg-signal-soft/60"
                  : "border-line bg-surface/50 hover:border-line hover:bg-surface-2",
              )}
            >
              {selected && (
                <span className="absolute right-2 top-2 grid h-4 w-4 place-items-center rounded-full bg-signal text-[#1a0e06]">
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
              )}
              <Avatar seed={c.seed} label={c.name} size={32} />
              <div>
                <p className="text-sm font-medium leading-tight">{c.name}</p>
                <p className="mt-0.5 line-clamp-2 text-xs text-faint">{c.blurb}</p>
              </div>
            </button>
          );
        })}
      </div>
      <p className="text-[0.7rem] leading-snug text-faint">{AFFILIATION_NOTE}</p>
    </div>
  );
}
