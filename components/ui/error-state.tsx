import { OctagonAlert } from "lucide-react";
import type { ReactNode } from "react";

type ErrorStateProps = {
  action?: ReactNode;
  description: string;
  title: string;
};

export function ErrorState({ action, description, title }: ErrorStateProps) {
  return (
    <div
      className="flex min-h-52 flex-col items-center justify-center px-6 py-10 text-center"
      role="alert"
    >
      <div className="text-critical bg-critical-soft grid size-9 place-items-center rounded-full">
        <OctagonAlert aria-hidden="true" className="size-4" />
      </div>
      <h3 className="text-ink mt-3 text-sm font-bold">{title}</h3>
      <p className="text-ink-muted mt-1 max-w-xs text-xs leading-5">
        {description}
      </p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
