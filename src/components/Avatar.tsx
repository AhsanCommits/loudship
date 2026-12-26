import { cn } from "@/lib/cn";

/** Deterministic illustrated avatar — a generated colour and initials. No real photos. */
function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function initials(label: string): string {
  const parts = label.replace(/[^a-zA-Z ]/g, " ").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "·";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Avatar({
  seed,
  label,
  src,
  size = 40,
  className,
}: {
  seed: string;
  label?: string;
  src?: string;
  size?: number;
  className?: string;
}) {
  const h = hash(seed);
  const hue = h % 360;
  const text = initials(label ?? seed);

  return (
    <div
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-full",
        className,
      )}
      style={{
        width: size,
        height: size,
        background: `hsl(${hue} 65% 34%)`,
      }}
      aria-hidden={!label}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={label ?? ""} className="h-full w-full object-cover" />
      ) : (
        // Initials would be unreadable in the smallest size, where the name sits beside it.
        size >= 24 && (
          <span className="font-semibold text-white" style={{ fontSize: size * 0.38 }}>
            {text}
          </span>
        )
      )}
    </div>
  );
}
