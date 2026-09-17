import type { ReactNode } from "react";
import { CircleHelp } from "lucide-react";
import Link from "next/link";

type PageHeaderProps = {
  actions?: ReactNode;
  description?: string;
  eyebrow?: string;
  title: string;
};

export function PageHeader({
  actions,
  description,
  eyebrow,
  title,
}: PageHeaderProps) {
  return (
    <header className="border-line flex flex-col justify-between gap-5 border-b pb-6 md:flex-row md:items-end">
      <div className="max-w-3xl md:max-w-[62%]">
        {eyebrow ? (
          <p className="text-accent mb-2 text-[11px] font-bold tracking-[0.12em] uppercase">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-ink text-3xl font-semibold tracking-[-0.035em] md:text-[2.1rem]">
          {title}
        </h1>
        {description ? (
          <p className="text-ink-muted mt-2 max-w-2xl text-sm leading-6">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Link
            className="text-ink-muted hover:text-primary inline-flex min-h-9 items-center gap-1.5 px-2 text-xs font-bold"
            href="/tutorial"
          >
            <CircleHelp aria-hidden="true" className="size-3.5" />
            Como usar
          </Link>
          {actions}
        </div>
      ) : (
        <Link
          className="text-ink-muted hover:text-primary inline-flex min-h-9 shrink-0 items-center gap-1.5 px-2 text-xs font-bold"
          href="/tutorial"
        >
          <CircleHelp aria-hidden="true" className="size-3.5" />
          Como usar
        </Link>
      )}
    </header>
  );
}
