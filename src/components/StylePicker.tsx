import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { WRITING_STYLES } from "@/lib/styles";

export function StylePicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {WRITING_STYLES.map((c) => {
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
            <div>
              <p className="pr-5 text-sm font-medium leading-tight">{c.name}</p>
              <p className="mt-0.5 line-clamp-2 text-xs text-faint">{c.blurb}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
