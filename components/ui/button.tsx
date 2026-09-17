import type { ButtonHTMLAttributes, ReactNode } from "react";

import { cn } from "@/utils/cn";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon?: ReactNode;
  size?: "compact" | "default";
  variant?: "accent" | "danger" | "primary" | "quiet" | "secondary";
};

const variantClasses = {
  accent:
    "border-accent bg-accent text-white hover:bg-accent-hover disabled:border-accent/40 disabled:bg-accent/40",
  danger:
    "border-critical bg-critical text-white hover:bg-critical-hover disabled:bg-critical/45",
  primary:
    "border-primary bg-primary text-white hover:bg-primary-hover disabled:border-primary/40 disabled:bg-primary/40",
  quiet:
    "border-transparent bg-transparent text-ink-muted hover:bg-surface-muted hover:text-ink disabled:text-ink-muted/45",
  secondary:
    "border-line bg-surface text-ink shadow-low hover:border-line-strong hover:bg-white disabled:bg-surface-muted disabled:text-ink-muted/55",
} as const;

export function Button({
  children,
  className,
  icon,
  size = "default",
  type = "button",
  variant = "primary",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "rounded-control inline-flex items-center justify-center gap-2 border text-sm font-semibold transition-colors disabled:pointer-events-none",
        size === "default" && "min-h-10 px-4 py-2",
        size === "compact" && "min-h-8 px-3 py-1.5 text-xs",
        variantClasses[variant],
        className,
      )}
      type={type}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}
