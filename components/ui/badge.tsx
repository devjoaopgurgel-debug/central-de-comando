import type { HTMLAttributes } from "react";

import { cn } from "@/utils/cn";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: "accent" | "neutral" | "primary" | "strong";
};

const variantClasses = {
  accent: "border-accent/20 bg-accent-soft text-accent-hover",
  neutral: "border-line bg-surface-muted text-ink-muted",
  primary: "border-primary/15 bg-primary-soft text-primary-hover",
  strong: "border-sidebar bg-sidebar text-white",
} as const;

export function Badge({
  children,
  className,
  variant = "neutral",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center rounded-full border px-2.5 py-1 text-[11px] leading-none font-bold tracking-[0.02em]",
        variantClasses[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
