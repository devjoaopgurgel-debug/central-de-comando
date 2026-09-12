import type { TextareaHTMLAttributes } from "react";

import { cn } from "@/utils/cn";

type TextareaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> & {
  hint?: string;
  id: string;
  label: string;
};

export function Textarea({
  className,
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
        aria-describedby={hint ? `${id}-hint` : undefined}
        className={cn(
          "rounded-control border-line bg-surface text-ink shadow-low disabled:bg-surface-muted min-h-24 w-full resize-y border px-3 py-2.5 text-sm leading-5 placeholder:text-[#9a9a92] hover:border-[#bdb7ab]",
          className,
        )}
        id={id}
        {...props}
      />
      {hint ? (
        <p className="text-ink-muted text-xs" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
