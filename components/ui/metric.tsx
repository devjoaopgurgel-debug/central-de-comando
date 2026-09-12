import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

import { cn } from "@/utils/cn";

type MetricProps = {
  change?: string;
  direction?: "down" | "flat" | "up";
  label: string;
  note?: string;
  value: string;
};

const directionStyles = {
  down: { className: "text-critical", icon: ArrowDownRight },
  flat: { className: "text-ink-muted", icon: Minus },
  up: { className: "text-healthy", icon: ArrowUpRight },
} as const;

export function Metric({
  change,
  direction = "flat",
  label,
  note,
  value,
}: MetricProps) {
  const { className, icon: Icon } = directionStyles[direction];

  return (
    <div className="border-line min-w-0 border-l pl-4 first:border-l-0 first:pl-0 sm:pl-5">
      <p className="text-ink-muted truncate text-xs font-semibold">{label}</p>
      <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <p
          className="text-ink font-mono text-2xl font-medium tracking-[-0.03em]"
          data-numeric
        >
          {value}
        </p>
        {change ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 text-xs font-bold",
              className,
            )}
          >
            <Icon aria-hidden="true" className="size-3.5" />
            {change}
          </span>
        ) : null}
      </div>
      {note ? <p className="text-ink-muted mt-1 text-[11px]">{note}</p> : null}
    </div>
  );
}
