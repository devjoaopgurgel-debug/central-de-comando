import type { InputHTMLAttributes } from "react";

import { cn } from "@/utils/cn";

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  error?: string;
  hint?: string;
  id: string;
  label: string;
};

export function Input({
  className,
  error,
  hint,
  id,
  label,
  ...props
}: InputProps) {
  const descriptionId = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className="grid gap-1.5">
      <label className="text-ink text-xs font-semibold" htmlFor={id}>
        {label}
      </label>
      <input
        aria-describedby={descriptionId}
        aria-invalid={Boolean(error)}
        className={cn(
          "rounded-control border-line bg-surface text-ink shadow-low disabled:bg-surface-muted disabled:text-ink-muted/60 placeholder:text-ink-subtle hover:border-line-strong min-h-10 w-full border px-3 text-sm",
          error && "border-critical",
          className,
        )}
        id={id}
        {...props}
      />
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
