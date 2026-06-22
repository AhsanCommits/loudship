import { Radio } from "lucide-react";
import { cn } from "@/lib/cn";

export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div className="relative grid h-9 w-9 place-items-center rounded-xl signal-gradient">
        <Radio className="h-5 w-5 text-[#1a0e06]" strokeWidth={2.4} />
        <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-teal beacon-dot ring-2 ring-background" />
      </div>
      {!compact && (
        <span className="text-lg font-semibold tracking-tight">
          Loud<span className="signal-text">ship</span>
        </span>
      )}
    </div>
  );
}
