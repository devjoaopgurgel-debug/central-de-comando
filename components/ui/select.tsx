import { ChevronDown } from "lucide-react";
import type { SelectHTMLAttributes } from "react";

import { cn } from "@/utils/cn";

type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "id"> & {
  error?: string;
  hint?: string;
  id: string;
  label: string;
};

export function Select({
  children,
  className,
  error,
  hint,
  id,
  label,
  ...props
}: SelectProps) {
  return (
    <div className="grid gap-1.5">
      <label className="text-ink text-xs font-semibold" htmlFor={id}>
        {label}
      </label>
      <div className="relative">
        <select
          aria-describedby={
            error ? `${id}-error` : hint ? `${id}-hint` : undefined
          }
          aria-invalid={Boolean(error)}
          className={cn(
            "rounded-control border-line bg-surface text-ink shadow-low disabled:bg-surface-muted disabled:text-ink-muted/60 hover:border-line-strong min-h-10 w-full appearance-none border py-2 pr-9 pl-3 text-sm",
            error && "border-critical",
            className,
          )}
          id={id}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="text-ink-muted pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
        />
      </div>
      {error ? (
        <p className="text-critical text-xs" id={`${id}-error`}>
          {error}
        </p>
      ) : hint ? (
        <p className="text-ink-muted text-xs" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
