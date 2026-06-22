import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

export const buttonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/60 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98]",
  {
    variants: {
      variant: {
        signal:
          "signal-gradient text-[#1a0e06] font-semibold shadow-[0_8px_30px_-12px_rgba(255,138,61,0.7)] hover:brightness-110",
        outline:
          "border border-line bg-surface/60 text-foreground hover:bg-surface-2 hover:border-line",
        ghost: "text-muted hover:text-foreground hover:bg-surface-2",
        subtle: "bg-surface-2 text-foreground hover:bg-line/60",
        danger:
          "border border-line bg-surface/60 text-foreground hover:border-signal-2/60 hover:text-signal-2",
      },
      size: {
        sm: "h-8 px-3 text-sm",
        md: "h-10 px-4 text-sm",
        lg: "h-12 px-6 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: { variant: "outline", size: "md" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  ),
);
Button.displayName = "Button";
