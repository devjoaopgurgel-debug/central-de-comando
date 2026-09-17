import type { TextareaHTMLAttributes } from "react";

import { cn } from "@/utils/cn";

type TextareaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> & {
  error?: string;
  hint?: string;
  id: string;
  label: string;
};

export function Textarea({
  className,
  error,
  hint,
  id,
  label,
  ...props
}: TextareaProps) {
  return (
    <div className="grid gap-1.5">
      <label className="text-ink text-xs font-semibold" htmlFor={id}>
        {label}
      </label>
      <textarea
        aria-describedby={
          error ? `${id}-error` : hint ? `${id}-hint` : undefined
        }
        aria-invalid={Boolean(error)}
        className={cn(
          "rounded-control border-line bg-surface text-ink shadow-low disabled:bg-surface-muted placeholder:text-ink-subtle hover:border-line-strong min-h-24 w-full resize-y border px-3 py-2.5 text-sm leading-5",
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
