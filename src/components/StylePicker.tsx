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
    <div role="group" aria-label="Writing style" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {WRITING_STYLES.map((c) => {
        const selected = c.id === value;
        return (
          <button
            key={c.id}
            onClick={() => onChange(c.id)}
            aria-pressed={selected}
            className={cn(
              "relative flex cursor-pointer flex-col gap-2 p-3 text-left transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
              selected
                ? "bg-foreground text-white"
                : "bg-background hover:bg-surface-2",
            )}
          >
            {selected && (
              <span className="absolute right-2 top-2 grid h-4 w-4 place-items-center bg-pick text-foreground">
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
            )}
            <div>
              <p className="pr-5 text-[0.9375rem] font-bold leading-tight tracking-tight">{c.name}</p>
              <p className={cn("mt-1 line-clamp-3 text-[0.8125rem] leading-snug", selected ? "text-white" : "text-muted")}>{c.blurb}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
